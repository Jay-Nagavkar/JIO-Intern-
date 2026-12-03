import { useState } from "react";
import { Header } from "./components/Header.tsx";
import { DeliverableForm } from "./components/DeliverableForm.tsx";
import { FilterBar } from "./components/FilterBar.tsx";
import { DeliverableCard } from "./components/DeliverableCard.tsx";
import type {
  CategoryFilter,
  DeliverableDraft,
  DeliverableItem,
  StatusFilter
} from "./types.ts";

const INITIAL_DELIVERABLES: readonly DeliverableItem[] = [
  {
    id: "TSK-01",
    title: "Design typed domain interfaces and union filters",
    category: "State",
    priority: "high",
    estimatedHours: 2,
    completed: true
  },
  {
    id: "TSK-02",
    title: "Build reusable presentational DeliverableCard component",
    category: "UI",
    priority: "medium",
    estimatedHours: 2.5,
    completed: true
  },
  {
    id: "TSK-03",
    title: "Connect async JSON client with typed error boundaries",
    category: "API",
    priority: "high",
    estimatedHours: 3.5,
    completed: false
  },
  {
    id: "TSK-04",
    title: "Verify keyboard navigation and focus-visible states",
    category: "Testing",
    priority: "low",
    estimatedHours: 1.5,
    completed: false
  }
];

export function App() {
  const [items, setItems] = useState<readonly DeliverableItem[]>(INITIAL_DELIVERABLES);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>("All");
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const editingItem =
    editingId !== null ? items.find(item => item.id === editingId) ?? null : null;

  function handleSaveDeliverable(draft: DeliverableDraft): void {
    if (editingId !== null) {
      setItems(prev =>
        prev.map(item =>
          item.id === editingId ? { ...item, ...draft } : item
        )
      );
      setEditingId(null);
      return;
    }

    const newItem: DeliverableItem = {
      id: `TSK-${String(Date.now()).slice(-4)}`,
      ...draft,
      completed: false
    };

    setItems(prev => [newItem, ...prev]);
    setSelectedCategory("All");
    setSelectedStatus("all");
    setSearchQuery("");
  }

  function handleToggleComplete(id: string): void {
    setItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  }

  function handleDeleteDeliverable(id: string): void {
    setItems(prev => prev.filter(item => item.id !== id));
    if (editingId === id) {
      setEditingId(null);
    }
  }

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const visibleItems = items.filter(item => {
    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;
    const matchesStatus =
      selectedStatus === "all" ||
      (selectedStatus === "completed" && item.completed) ||
      (selectedStatus === "pending" && !item.completed);
    const matchesQuery =
      normalizedSearch === "" ||
      item.title.toLowerCase().includes(normalizedSearch);
    return matchesCategory && matchesStatus && matchesQuery;
  });

  const completedCount = items.filter(item => item.completed).length;
  const remainingHours = items
    .filter(item => !item.completed)
    .reduce((sum, item) => sum + item.estimatedHours, 0);

  return (
    <main className="app-container">
      <Header
        totalCount={items.length}
        completedCount={completedCount}
        remainingHours={remainingHours}
      />

      <DeliverableForm
        key={editingItem?.id ?? "create"}
        editingItem={editingItem}
        onSave={handleSaveDeliverable}
        onCancelEdit={() => setEditingId(null)}
      />

      <section className="card-surface" aria-labelledby="backlog-heading">
        <div className="section-header">
          <h2 id="backlog-heading" className="section-title">Sprint Backlog</h2>
        </div>

        <FilterBar
          selectedCategory={selectedCategory}
          selectedStatus={selectedStatus}
          searchQuery={searchQuery}
          onCategoryChange={setSelectedCategory}
          onStatusChange={setSelectedStatus}
          onSearchChange={setSearchQuery}
        />

        <div className="summary-bar">
          <span>
            Showing {visibleItems.length} of {items.length} deliverables
          </span>
          {editingId !== null && <span>Editing mode active</span>}
        </div>

        {visibleItems.length === 0 ? (
          <p className="empty-state">
            No deliverables match the current category, status, or search filter.
          </p>
        ) : (
          <div className="deliverable-grid">
            {visibleItems.map(item => (
              <DeliverableCard
                key={item.id}
                item={item}
                isEditing={item.id === editingId}
                onToggle={handleToggleComplete}
                onEdit={target => setEditingId(target.id)}
                onDelete={handleDeleteDeliverable}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default App;