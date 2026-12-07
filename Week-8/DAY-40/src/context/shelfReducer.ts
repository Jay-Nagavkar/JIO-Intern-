import type {
  ReadingStatus,
  ShelfAction,
  ShelfState,
  ShelvedBook
} from '../types/bookvault';

export const SHELF_STORAGE_KEY = 'bookvault.shelf.v1';

export const initialShelfState: ShelfState = {
  entities: {},
  orderedIds: [],
  announcement: ''
};

const VALID_STATUSES: readonly ReadingStatus[] = ['want-to-read', 'reading', 'completed'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidShelvedBook(value: unknown): value is ShelvedBook {
  if (!isRecord(value)) {
    return false;
  }

  const validRating =
    value.rating === null ||
    (typeof value.rating === 'number' && value.rating >= 1 && value.rating <= 5);

  return (
    typeof value.workId === 'string' &&
    typeof value.title === 'string' &&
    Array.isArray(value.authors) &&
    (value.firstPublishYear === null || typeof value.firstPublishYear === 'number') &&
    (value.coverId === null || typeof value.coverId === 'number') &&
    Array.isArray(value.subjects) &&
    typeof value.editionCount === 'number' &&
    VALID_STATUSES.includes(value.status as ReadingStatus) &&
    validRating &&
    typeof value.takeaway === 'string' &&
    typeof value.updatedAt === 'string'
  );
}

export function parseStoredShelfState(raw: string | null): ShelfState {
  if (!raw) {
    return initialShelfState;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || !isRecord(parsed.entities) || !Array.isArray(parsed.orderedIds)) {
      return initialShelfState;
    }

    const entities: Record<string, ShelvedBook> = {};
    const orderedIds: string[] = [];

    for (const rawId of parsed.orderedIds) {
      if (typeof rawId !== 'string') {
        continue;
      }
      const candidate = parsed.entities[rawId];
      if (isValidShelvedBook(candidate) && !entities[rawId]) {
        entities[rawId] = candidate;
        orderedIds.push(rawId);
      }
    }

    return { entities, orderedIds, announcement: '' };
  } catch {
    return initialShelfState;
  }
}

export function shelfReducer(state: ShelfState, action: ShelfAction): ShelfState {
  switch (action.type) {
    case 'SAVE_BOOK': {
      const book = action.payload;
      if (state.entities[book.workId]) {
        return {
          ...state,
          announcement: `${book.title} is already on your shelf.`
        };
      }

      const newEntry: ShelvedBook = {
        ...book,
        status: 'want-to-read',
        rating: null,
        takeaway: '',
        updatedAt: new Date().toISOString()
      };

      return {
        entities: {
          ...state.entities,
          [book.workId]: newEntry
        },
        orderedIds: [book.workId, ...state.orderedIds],
        announcement: `Saved ${book.title} to your reading shelf.`
      };
    }

    case 'UPDATE_STUDY_LOG': {
      const existing = state.entities[action.payload.workId];
      if (!existing) {
        return state;
      }

      const updated: ShelvedBook = {
        ...existing,
        status: action.payload.status,
        rating: action.payload.rating,
        takeaway: action.payload.takeaway.trim(),
        updatedAt: new Date().toISOString()
      };

      return {
        ...state,
        entities: {
          ...state.entities,
          [existing.workId]: updated
        },
        announcement: `Updated study log for ${existing.title}.`
      };
    }

    case 'REMOVE_BOOK': {
      const existing = state.entities[action.payload.workId];
      if (!existing) {
        return state;
      }

      const nextEntities = { ...state.entities };
      delete nextEntities[action.payload.workId];

      return {
        entities: nextEntities,
        orderedIds: state.orderedIds.filter((id) => id !== action.payload.workId),
        announcement: `Removed ${existing.title} from your reading shelf.`
      };
    }

    case 'CLEAR_ANNOUNCEMENT': {
      if (!state.announcement) {
        return state;
      }
      return {
        ...state,
        announcement: ''
      };
    }

    default: {
      const exhaustiveCheck: never = action;
      return exhaustiveCheck;
    }
  }
}