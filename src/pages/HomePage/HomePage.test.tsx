import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { HomePage } from '@/pages/HomePage/HomePage';

function renderHome() {
  return render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  );
}

describe('HomePage', () => {
  it('renders the mock podcast catalog in the main region', () => {
    renderHome();

    expect(screen.getByRole('main', { name: 'Podcasts' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(8);
    expect(screen.getByText('8 podcasts')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /The Joe Budden Podcast/i })).toHaveAttribute(
      'href',
      '/podcast/1535809341',
    );
    expect(screen.getByText('Author: The Joe Budden Network')).toBeInTheDocument();
  });

  it('filters in place, updates the counter and shows an accessible empty state', () => {
    renderHome();
    const searchInput = screen.getByRole('searchbox', { name: 'Filter podcasts' });

    fireEvent.change(searchInput, { target: { value: 'exploder' } });

    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByText('1 podcast')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Song Exploder/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /The Joe Budden Podcast/i })).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'nothing' } });

    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
    expect(screen.getByText('0 podcasts')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('No podcasts found for “nothing”.');
  });
});
