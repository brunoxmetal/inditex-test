import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { PodcastCatalogProvider } from '@/features/podcasts/context/PodcastCatalogProvider';
import type { Podcast } from '@/features/podcasts/domain/podcast';
import { HomePage } from '@/pages/HomePage/HomePage';
import { createPodcast } from '@/test/fixtures/podcasts';

const podcasts = [
  createPodcast({
    id: '1535809341',
    title: 'The Joe Budden Podcast',
    author: 'The Joe Budden Network',
  }),
  createPodcast({ id: '788236947', title: 'Song Exploder', author: 'Hrishikesh Hirway' }),
];

function renderHome(catalog: readonly Podcast[]) {
  return render(
    <MemoryRouter>
      <PodcastCatalogProvider podcasts={catalog}>
        <HomePage />
      </PodcastCatalogProvider>
    </MemoryRouter>,
  );
}

describe('HomePage', () => {
  it('renders the podcast catalog from the provider in the main region', () => {
    renderHome(podcasts);

    expect(screen.getByRole('main', { name: 'Podcasts' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('2 podcasts')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /The Joe Budden Podcast/i })).toHaveAttribute(
      'href',
      '/podcast/1535809341',
    );
    expect(screen.getByText('Author: The Joe Budden Network')).toBeInTheDocument();
  });

  it('filters in place, updates the counter and shows an accessible empty state', () => {
    renderHome(podcasts);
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
