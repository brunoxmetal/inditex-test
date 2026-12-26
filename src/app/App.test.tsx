import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { routes } from '@/app/routes';
import {
  createAppleLookupEpisode,
  createAppleLookupPodcast,
  createApplePodcastEntry,
  createApplePodcastLookup,
  createAppleTopPodcastsFeed,
  jsonResponse,
  stubFetch,
  stubJsonFetch,
} from '@/test/fixtures/podcasts';
import { renderWithDataRouter } from '@/test/render';

describe('App', () => {
  it('renders the brand link to the home route', async () => {
    stubJsonFetch(createAppleTopPodcastsFeed([]));
    renderWithDataRouter(routes);

    expect(await screen.findByRole('link', { name: 'Podcaster' })).toHaveAttribute('href', '/');
  });

  it('renders the home view with podcasts loaded from the feed', async () => {
    stubJsonFetch(
      createAppleTopPodcastsFeed([
        createApplePodcastEntry({ id: '1535809341', title: 'The Joe Budden Podcast' }),
        createApplePodcastEntry({ id: '788236947', title: 'Song Exploder' }),
      ]),
    );
    renderWithDataRouter(routes);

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
    renderWithDataRouter(routes);

    expect(await screen.findByRole('main', { name: 'Podcasts' })).toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
    expect(errorSpy).toHaveBeenCalledWith('Failed to load podcast catalog', expect.any(Error));
  });

  it('navigates from a home card to the podcast detail and episode views', async () => {
    const user = userEvent.setup();
    const feed = createAppleTopPodcastsFeed([
      createApplePodcastEntry({
        id: '1535809341',
        title: 'The Joe Budden Podcast',
        summary: 'RSS summary',
      }),
    ]);
    const lookup = createApplePodcastLookup(createAppleLookupPodcast(), [
      createAppleLookupEpisode({ title: 'Episode One' }),
    ]);
    stubFetch((url) => {
      const decodedUrl = decodeURIComponent(url);
      return Promise.resolve(jsonResponse(decodedUrl.includes('/lookup') ? lookup : feed));
    });
    renderWithDataRouter(routes);

    await user.click(await screen.findByRole('link', { name: /The Joe Budden Podcast/i }));

    expect(await screen.findByRole('main', { name: 'Podcast detail' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'The Joe Budden Podcast' }),
    ).toBeInTheDocument();
    expect(screen.getByText('RSS summary')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Episodes: 1' })).toBeInTheDocument();
    const episodeLink = screen.getByRole('link', { name: 'Episode One' });
    expect(episodeLink).toHaveAttribute('href', '/podcast/1535809341/episode/1001');

    await user.click(episodeLink);

    expect(await screen.findByRole('main', { name: 'Episode detail' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Episode One' })).toBeInTheDocument();
    expect(screen.getByLabelText('Play Episode One')).toHaveAttribute(
      'src',
      'https://example.com/episodes/one.mp3',
    );
  });
});
