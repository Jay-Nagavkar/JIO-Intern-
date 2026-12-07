import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

const mockSearchPayload = {
  docs: [
    {
      key: '/works/OL99901W',
      title: 'Refactoring: Improving the Design of Existing Code',
      author_name: ['Martin Fowler'],
      first_publish_year: 1999,
      cover_i: null,
      subject: ['Software Engineering', 'Testing'],
      edition_count: 9
    }
  ]
};

describe('BookVault App Integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.pushState({}, '', '/');

    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          status: 200,
          json: () => Promise.resolve(mockSearchPayload)
        })
      )
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('loads catalog books, saves a book to the shelf, and displays it on /shelf', async () => {
    const user = userEvent.setup();
    render(<App />);

    const bookHeading = await screen.findByRole('heading', {
      name: /refactoring: improving the design of existing code/i
    });
    expect(bookHeading).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /\+ save to shelf/i }));
    expect(screen.getByRole('button', { name: /on shelf/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    await user.click(screen.getByRole('link', { name: /my shelf/i }));

    expect(
      await screen.findByRole('heading', { name: /my reading & study shelf/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /refactoring: improving the design of existing code/i
      })
    ).toBeInTheDocument();
  });

  it('renders the 404 not-found view for unknown routes', async () => {
    window.history.pushState({}, '', '/non-existent-route');
    render(<App />);

    expect(
      await screen.findByRole('heading', { name: /page not found in bookvault/i })
    ).toBeInTheDocument();
  });
});