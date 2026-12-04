import { useCartDispatch, useCartState } from "../context/CartContext.tsx";
import { RESOURCE_CATALOG } from "../data/catalog.ts";

export function CatalogGrid() {
  const { entries } = useCartState();
  const dispatch = useCartDispatch();

  return (
    <section className="card-surface" aria-labelledby="catalog-heading">
      <div className="section-header">
        <h2 id="catalog-heading" className="section-title">Available Sprint Resources</h2>
      </div>

      <div className="catalog-list">
        {RESOURCE_CATALOG.map(item => {
          const inCart = entries.find(e => e.itemId === item.id);
          const qty = inCart !== undefined ? inCart.quantity : 0;

          return (
            <article key={item.id} className="catalog-card">
              <div className="item-info">
                <div className="item-top">
                  <span className="tier-badge">{item.category}</span>
                  <span className="item-price">{item.monthlyCredits} credits / mo</span>
                </div>
                <h3 className="item-name">{item.name}</h3>
                <p className="item-desc">{item.description}</p>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  dispatch({ type: "ITEM_ADDED", payload: { itemId: item.id } })
                }
              >
                {qty > 0 ? `Add Another (${qty} in cart)` : "Allocate Resource"}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}