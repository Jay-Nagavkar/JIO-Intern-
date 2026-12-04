import { useCartDispatch, useCartState } from "../context/CartContext.tsx";
import { RESOURCE_CATALOG } from "../data/catalog.ts";

export function CartPanel() {
  const { entries, monthlyBudget, lastSubmittedAt } = useCartState();
  const dispatch = useCartDispatch();

  const lineItems = entries
    .map(entry => {
      const product = RESOURCE_CATALOG.find(item => item.id === entry.itemId);
      if (product === undefined) return null;
      return {
        product,
        quantity: entry.quantity,
        subtotal: product.monthlyCredits * entry.quantity
      };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null);

  const totalCredits = lineItems.reduce((sum, row) => sum + row.subtotal, 0);
  const remainingCredits = monthlyBudget - totalCredits;
  const isOverBudget = remainingCredits < 0;

  function handleProvision(): void {
    const timestamp = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
    dispatch({ type: "PROVISION_SUBMITTED", payload: { timestamp } });
  }

  return (
    <aside className="card-surface" aria-labelledby="cart-heading">
      <div className="section-header">
        <h2 id="cart-heading" className="section-title">Sprint Allocation Summary</h2>
        {lineItems.length > 0 && (
          <button
            type="button"
            className="btn"
            onClick={() => dispatch({ type: "CART_CLEARED" })}
          >
            Clear All
          </button>
        )}
      </div>

      {lineItems.length === 0 ? (
        <p className="empty-cart">
          No cloud resources allocated yet. Select items from the catalog to begin.
        </p>
      ) : (
        <>
          <ul className="cart-list">
            {lineItems.map(({ product, quantity, subtotal }) => (
              <li key={product.id} className="cart-row">
                <div>
                  <p className="cart-item-title">{product.name}</p>
                  <p className="cart-item-sub">
                    {product.monthlyCredits} credits × {quantity} = {subtotal} credits
                  </p>
                </div>

                <div className="qty-controls">
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() =>
                      dispatch({
                        type: "QUANTITY_DECREMENTED",
                        payload: { itemId: product.id }
                      })
                    }
                    aria-label={`Decrease ${product.name} quantity`}
                  >
                    −
                  </button>
                  <span className="qty-value">{quantity}</span>
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() =>
                      dispatch({
                        type: "ITEM_ADDED",
                        payload: { itemId: product.id }
                      })
                    }
                    aria-label={`Increase ${product.name} quantity`}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="remove-link"
                    onClick={() =>
                      dispatch({
                        type: "ITEM_REMOVED",
                        payload: { itemId: product.id }
                      })
                    }
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="summary-box">
            <div className="summary-line">
              <span>Monthly Sprint Budget</span>
              <span>{monthlyBudget} credits</span>
            </div>
            <div className="summary-line">
              <span>Remaining Allowance</span>
              <span>{remainingCredits} credits</span>
            </div>
            <div className="summary-total">
              <span>Total Monthly Cost</span>
              <span>{totalCredits} credits</span>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              disabled={isOverBudget}
              onClick={handleProvision}
            >
              Confirm Resource Allocation
            </button>
          </div>

          {isOverBudget && (
            <p className="alert-banner" role="alert">
              Allocation exceeds the {monthlyBudget}-credit sprint cap by {Math.abs(remainingCredits)} credits.
            </p>
          )}

          {lastSubmittedAt !== null && !isOverBudget && (
            <p className="confirmed-banner" role="status">
              Allocation locked and provisioned at {lastSubmittedAt}.
            </p>
          )}
        </>
      )}
    </aside>
  );
}