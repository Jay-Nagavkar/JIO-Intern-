import { describe, expect, it } from 'vitest';
import type { BookSummary } from '../types/bookvault';
import {
  initialShelfState,
  parseStoredShelfState,
  shelfReducer
} from './shelfReducer';

const sampleBook: BookSummary = {
  workId: 'OL82563W',
  title: 'Designing Data-Intensive Applications',
  authors: ['Martin Kleppmann'],
  firstPublishYear: 2017,
  coverId: 8259443,
  subjects: ['Distributed Systems', 'Databases'],
  editionCount: 12
};

describe('shelfReducer', () => {
  it('saves a new book with default want-to-read status and announcement', () => {
    const next = shelfReducer(initialShelfState, {
      type: 'SAVE_BOOK',
      payload: sampleBook
    });

    expect(next.orderedIds).toEqual(['OL82563W']);
    expect(next.entities['OL82563W']?.status).toBe('want-to-read');
    expect(next.entities['OL82563W']?.rating).toBeNull();
    expect(next.announcement).toContain('Designing Data-Intensive Applications');
  });

  it('prevents duplicate entries when saving an already shelved book', () => {
    const first = shelfReducer(initialShelfState, {
      type: 'SAVE_BOOK',
      payload: sampleBook
    });
    const second = shelfReducer(first, {
      type: 'SAVE_BOOK',
      payload: sampleBook
    });

    expect(second.orderedIds).toEqual(['OL82563W']);
    expect(second.announcement).toContain('already on your shelf');
  });

  it('updates reading status, rating, and trimmed takeaway notes', () => {
    const saved = shelfReducer(initialShelfState, {
      type: 'SAVE_BOOK',
      payload: sampleBook
    });

    const updated = shelfReducer(saved, {
      type: 'UPDATE_STUDY_LOG',
      payload: {
        workId: 'OL82563W',
        status: 'completed',
        rating: 5,
        takeaway: '  Replication, partitioning, and consensus trade-offs explained clearly.  '
      }
    });

    const record = updated.entities['OL82563W'];
    expect(record?.status).toBe('completed');
    expect(record?.rating).toBe(5);
    expect(record?.takeaway).toBe(
      'Replication, partitioning, and consensus trade-offs explained clearly.'
    );
  });

  it('removes a book cleanly from entities and orderedIds', () => {
    const saved = shelfReducer(initialShelfState, {
      type: 'SAVE_BOOK',
      payload: sampleBook
    });
    const removed = shelfReducer(saved, {
      type: 'REMOVE_BOOK',
      payload: { workId: 'OL82563W' }
    });

    expect(removed.orderedIds).toEqual([]);
    expect(removed.entities['OL82563W']).toBeUndefined();
  });
});

describe('parseStoredShelfState', () => {
  it('returns initial state when given malformed JSON or invalid schema', () => {
    expect(parseStoredShelfState('{not-valid-json')).toEqual(initialShelfState);
    expect(parseStoredShelfState(JSON.stringify({ entities: null }))).toEqual(initialShelfState);
  });

  it('drops corrupted individual book entries while preserving valid ones', () => {
    const raw = JSON.stringify({
      orderedIds: ['OL82563W', 'BAD_ID'],
      entities: {
        OL82563W: {
          ...sampleBook,
          status: 'reading',
          rating: 4,
          takeaway: 'Chapter 5 on replication',
          updatedAt: '2026-12-07T10:00:00.000Z'
        },
        BAD_ID: {
          workId: 'BAD_ID',
          status: 'invalid-status'
        }
      }
    });

    const hydrated = parseStoredShelfState(raw);
    expect(hydrated.orderedIds).toEqual(['OL82563W']);
    expect(hydrated.entities['BAD_ID']).toBeUndefined();
  });
});