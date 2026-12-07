export type ReadingStatus = 'want-to-read' | 'reading' | 'completed';

export interface BookSummary {
  readonly workId: string;
  readonly title: string;
  readonly authors: readonly string[];
  readonly firstPublishYear: number | null;
  readonly coverId: number | null;
  readonly subjects: readonly string[];
  readonly editionCount: number;
}

export interface BookDetail extends BookSummary {
  readonly description: string;
  readonly firstPublishDate: string;
}

export interface ShelvedBook extends BookSummary {
  status: ReadingStatus;
  rating: number | null;
  takeaway: string;
  updatedAt: string;
}

export interface ShelfState {
  entities: Record<string, ShelvedBook>;
  orderedIds: string[];
  announcement: string;
}

export type ShelfAction =
  | { type: 'SAVE_BOOK'; payload: BookSummary }
  | {
      type: 'UPDATE_STUDY_LOG';
      payload: {
        workId: string;
        status: ReadingStatus;
        rating: number | null;
        takeaway: string;
      };
    }
  | { type: 'REMOVE_BOOK'; payload: { workId: string } }
  | { type: 'CLEAR_ANNOUNCEMENT' };

export interface StudyFormValues {
  status: ReadingStatus;
  rating: string;
  takeaway: string;
}

export interface StudyFormErrors {
  rating?: string;
  takeaway?: string;
}