import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { ShelvedBook } from '../types/bookvault';
import { StudyLogForm } from './StudyLogForm';

const baseShelvedBook: ShelvedBook = {
  workId: 'OL12345W',
  title: 'Clean Architecture',
  authors: ['Robert C. Martin'],
  firstPublishYear: 2017,
  coverId: null,
  subjects: ['Software Architecture'],
  editionCount: 5,
  status: 'want-to-read',
  rating: null,
  takeaway: '',
  updatedAt: '2026-12-07T09:00:00.000Z'
};

describe('StudyLogForm', () => {
  it('shows validation errors when marking completed without rating or 20-char takeaway', async () => {
    const user = userEvent.setup();
    const onSaveLog = vi.fn();

    render(<StudyLogForm shelvedBook={baseShelvedBook} onSaveLog={onSaveLog} />);

    await user.selectOptions(screen.getByLabelText(/reading status/i), 'completed');
    await user.type(screen.getByLabelText(/key engineering takeaways/i), 'Too short');
    await user.click(screen.getByRole('button', { name: /save study log/i }));

    expect(
      screen.getByText(/please select a 1–5 usefulness rating when marking a book completed/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/completed books require at least 20 characters of key takeaways/i)
    ).toBeInTheDocument();
    expect(onSaveLog).not.toHaveBeenCalled();
  });

  it('submits valid completed study log and displays confirmation feedback', async () => {
    const user = userEvent.setup();
    const onSaveLog = vi.fn();

    render(<StudyLogForm shelvedBook={baseShelvedBook} onSaveLog={onSaveLog} />);

    await user.selectOptions(screen.getByLabelText(/reading status/i), 'completed');
    await user.selectOptions(screen.getByLabelText(/usefulness rating/i), '5');
    await user.type(
      screen.getByLabelText(/key engineering takeaways/i),
      'Dependency inversion keeps business rules isolated from frameworks and databases.'
    );
    await user.click(screen.getByRole('button', { name: /save study log/i }));

    expect(onSaveLog).toHaveBeenCalledWith({
      workId: 'OL12345W',
      status: 'completed',
      rating: 5,
      takeaway:
        'Dependency inversion keeps business rules isolated from frameworks and databases.'
    });
    expect(
      screen.getByText(/study progress and notes saved to your shelf/i)
    ).toBeInTheDocument();
  });
});