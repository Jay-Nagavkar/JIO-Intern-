import { CartProvider } from "./context/CartContext.tsx";
import { Header } from "./components/Header.tsx";
import { CatalogGrid } from "./components/CatalogGrid.tsx";
import { CartPanel } from "./components/CartPanel.tsx";

export function App() {
  return (
    <CartProvider>
      <main className="app-container">
        <Header />
        <div className="workspace-grid">
          <CatalogGrid />
          <CartPanel />
        </div>
      </main>
    </CartProvider>
  );
}

export default App;