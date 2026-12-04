import { createContext, useContext, useReducer } from "react";
import type { Dispatch, ReactNode } from "react";
import type { CartAction, CartState } from "../types.ts";

const INITIAL_CART_STATE: CartState = {
  entries: [
    { itemId: "res-edge-node", quantity: 1 },
    { itemId: "res-ci-runner", quantity: 1 }
  ],
  monthlyBudget: 200,
  lastSubmittedAt: null
};

function assertNever(value: never): never {
  throw new Error(`Unhandled cart action: ${JSON.stringify(value)}`);
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ITEM_ADDED": {
      const existing = state.entries.find(e => e.itemId === action.payload.itemId);
      const nextEntries =
        existing !== undefined
          ? state.entries.map(e =>
              e.itemId === action.payload.itemId
                ? { ...e, quantity: e.quantity + 1 }
                : e
            )
          : [...state.entries, { itemId: action.payload.itemId, quantity: 1 }];

      return {
        ...state,
        entries: nextEntries,
        lastSubmittedAt: null
      };
    }

    case "QUANTITY_DECREMENTED": {
      const nextEntries = state.entries
        .map(e =>
          e.itemId === action.payload.itemId
            ? { ...e, quantity: e.quantity - 1 }
            : e
        )
        .filter(e => e.quantity > 0);

      return {
        ...state,
        entries: nextEntries,
        lastSubmittedAt: null
      };
    }

    case "ITEM_REMOVED": {
      return {
        ...state,
        entries: state.entries.filter(e => e.itemId !== action.payload.itemId),
        lastSubmittedAt: null
      };
    }

    case "CART_CLEARED": {
      return {
        ...state,
        entries: [],
        lastSubmittedAt: null
      };
    }

    case "PROVISION_SUBMITTED": {
      return {
        ...state,
        lastSubmittedAt: action.payload.timestamp
      };
    }

    default:
      return assertNever(action);
  }
}

const CartStateContext = createContext<CartState | null>(null);
const CartDispatchContext = createContext<Dispatch<CartAction> | null>(null);

interface CartProviderProps {
  readonly children: ReactNode;
}

export function CartProvider({ children }: CartProviderProps) {
  const [state, dispatch] = useReducer(cartReducer, INITIAL_CART_STATE);

  return (
    <CartStateContext.Provider value={state}>
      <CartDispatchContext.Provider value={dispatch}>
        {children}
      </CartDispatchContext.Provider>
    </CartStateContext.Provider>
  );
}

export function useCartState(): CartState {
  const context = useContext(CartStateContext);
  if (context === null) {
    throw new Error("useCartState must be used within a CartProvider.");
  }
  return context;
}

export function useCartDispatch(): Dispatch<CartAction> {
  const context = useContext(CartDispatchContext);
  if (context === null) {
    throw new Error("useCartDispatch must be used within a CartProvider.");
  }
  return context;
}