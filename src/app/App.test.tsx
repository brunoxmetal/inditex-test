import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { routes } from '@/app/routes';
import {
  createApplePodcastEntry,
  createAppleTopPodcastsFeed,
  stubFetch,
  stubJsonFetch,
} from '@/test/fixtures/podcasts';

function renderApp() {
  const router = createMemoryRouter(routes, { initialEntries: ['/'] });
  return render(<RouterProvider router={router} />);
}

describe('App', () => {
  it('renders the brand link to the home route', async () => {
    stubJsonFetch(createAppleTopPodcastsFeed([]));
    renderApp();

    expect(await screen.findByRole('link', { name: 'Podcaster' })).toHaveAttribute('href', '/');
  });

  it('renders the home view with podcasts loaded from the feed', async () => {
    stubJsonFetch(
      createAppleTopPodcastsFeed([
        createApplePodcastEntry({ id: '1535809341', title: 'The Joe Budden Podcast' }),
        createApplePodcastEntry({ id: '788236947', title: 'Song Exploder' }),
      ]),
    );
    renderApp();

    expect(await screen.findByRole('main', { name: 'Podcasts' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('link', { name: /The Joe Budden Podcast/i })).toHaveAttribute(
      'href',
      '/podcast/1535809341',
    );
  });

  it('logs loader failures and renders an empty catalog', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    stubFetch(() => Promise.reject(new Error('network down')));
    renderApp();

    expect(await screen.findByRole('main', { name: 'Podcasts' })).toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
    expect(errorSpy).toHaveBeenCalledWith('Failed to load podcast catalog', expect.any(Error));
  });
});
