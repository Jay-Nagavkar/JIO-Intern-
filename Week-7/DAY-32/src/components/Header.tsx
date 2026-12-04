import { useCartState } from "../context/CartContext.tsx";
import { RESOURCE_CATALOG } from "../data/catalog.ts";

export function Header() {
  const { entries, monthlyBudget } = useCartState();

  const totalUnits = entries.reduce((sum, entry) => sum + entry.quantity, 0);
  const totalCredits = entries.reduce((sum, entry) => {
    const product = RESOURCE_CATALOG.find(item => item.id === entry.itemId);
    return sum + (product !== undefined ? product.monthlyCredits * entry.quantity : 0);
  }, 0);

  const isOverBudget = totalCredits > monthlyBudget;

  return (
    <header className="site-header">
      <div>
        <h1>Cloud Resource Allocation Cart</h1>
        <p className="subtitle">Week 7 Day 32: Scaling State with useReducer &amp; Split Contexts</p>
      </div>

      <div className="header-pills">
        <span className="pill">{totalUnits} {totalUnits === 1 ? "Unit" : "Units"}</span>
        <span className={isOverBudget ? "pill over-budget" : "pill"}>
          {totalCredits} / {monthlyBudget} Credits
        </span>
      </div>
    </header>
  );
}