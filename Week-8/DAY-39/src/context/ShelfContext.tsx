import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type Dispatch,
  type ReactNode
} from 'react';
import type { ShelfAction, ShelfState } from '../types/bookvault';
import {
  initialShelfState,
  parseStoredShelfState,
  SHELF_STORAGE_KEY,
  shelfReducer
} from './shelfReducer';

const ShelfStateContext = createContext<ShelfState | undefined>(undefined);
const ShelfDispatchContext = createContext<Dispatch<ShelfAction> | undefined>(undefined);

function loadInitialShelf(): ShelfState {
  try {
    return parseStoredShelfState(window.localStorage.getItem(SHELF_STORAGE_KEY));
  } catch {
    return initialShelfState;
  }
}

export function ShelfProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(shelfReducer, undefined, loadInitialShelf);

  useEffect(() => {
    try {
      const serializable = JSON.stringify({
        entities: state.entities,
        orderedIds: state.orderedIds
      });
      window.localStorage.setItem(SHELF_STORAGE_KEY, serializable);
    } catch {
      return;
    }
  }, [state.entities, state.orderedIds]);

  return (
    <ShelfStateContext.Provider value={state}>
      <ShelfDispatchContext.Provider value={dispatch}>
        {children}
      </ShelfDispatchContext.Provider>
    </ShelfStateContext.Provider>
  );
}

export function useShelfState(): ShelfState {
  const context = useContext(ShelfStateContext);
  if (!context) {
    throw new Error('useShelfState must be used within a ShelfProvider');
  }
  return context;
}

export function useShelfDispatch(): Dispatch<ShelfAction> {
  const context = useContext(ShelfDispatchContext);
  if (!context) {
    throw new Error('useShelfDispatch must be used within a ShelfProvider');
  }
  return context;
}