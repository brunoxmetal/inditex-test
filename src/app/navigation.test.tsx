import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { routes } from '@/app/routes';
import {
  getPodcastDetailCacheKey,
  PODCAST_CACHE_KEY,
} from '@/features/podcasts/application/podcastCache';
import {
  createAppleLookupEpisode,
  createAppleLookupPodcast,
  createApplePodcastEntry,
  createApplePodcastLookup,
  createAppleTopPodcastsFeed,
  jsonResponse,
  stubFetch,
} from '@/test/fixtures/podcasts';
import type { MockFetchResponse } from '@/test/fixtures/podcasts';
import { renderWithDataRouter } from '@/test/render';

const PODCAST_ID = '1535809341';
const EPISODE_ID = '1001';
const DETAIL_CACHE_KEY = getPodcastDetailCacheKey(PODCAST_ID);
const feed = createAppleTopPodcastsFeed([
  createApplePodcastEntry({
    id: PODCAST_ID,
    title: 'The Joe Budden Podcast',
    summary: 'RSS summary',
  }),
]);
const lookup = createApplePodcastLookup(createAppleLookupPodcast(), [
  createAppleLookupEpisode({
    id: Number(EPISODE_ID),
    title: 'Episode One',
    description: '<p>Safe <strong>content</strong></p><script>alert(1)</script>',
  }),
  createAppleLookupEpisode({ id: 1002, title: 'Episode Two' }),
]);

function stubCatalogAndLookup(options: { readonly deferredLookup?: boolean } = {}) {
  let resolveLookup: ((response: MockFetchResponse) => void) | undefined;
  const fetchMock = stubFetch((url) => {
    const decodedUrl = decodeURIComponent(url);

    if (decodedUrl.includes('/lookup')) {
      if (options.deferredLookup) {
        return new Promise((resolve) => {
          resolveLookup = resolve;
        });
      }

      return Promise.resolve(jsonResponse(lookup));
    }

    return Promise.resolve(jsonResponse(feed));
  });

  return {
    fetchMock,
    resolveLookup: () => {
      resolveLookup?.(jsonResponse(lookup));
    },
  };
}

describe('three-view navigation', () => {
  it('navigates through the three views, follows back links and reuses cached data', async () => {
    const user = userEvent.setup();
    const { fetchMock } = stubCatalogAndLookup();
    renderWithDataRouter(routes);

    await user.click(await screen.findByRole('link', { name: /The Joe Budden Podcast/i }));

    expect(await screen.findByRole('main', { name: 'Podcast detail' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'The Joe Budden Podcast' }),
    ).toBeInTheDocument();
    expect(screen.getByText('RSS summary')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Episodes: 2' })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);

    await user.click(screen.getByRole('link', { name: 'Episode One' }));

    expect(await screen.findByRole('main', { name: 'Episode detail' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Episode One' })).toBeInTheDocument();
    expect(screen.getByText('content').tagName).toBe('STRONG');
    expect(screen.getByLabelText('Play Episode One')).toHaveAttribute(
      'src',
      'https://example.com/episodes/one.mp3',
    );
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const sidebar = screen.getByRole('complementary', { name: 'Podcast information' });
    expect(
      within(sidebar).getByRole('link', { name: 'The Joe Budden Podcast cover' }),
    ).toHaveAttribute('href', `/podcast/${PODCAST_ID}`);
    expect(within(sidebar).getByRole('link', { name: 'The Joe Budden Podcast' })).toHaveAttribute(
      'href',
      `/podcast/${PODCAST_ID}`,
    );
    expect(within(sidebar).getByRole('link', { name: 'The Joe Budden Network' })).toHaveAttribute(
      'href',
      `/podcast/${PODCAST_ID}`,
    );

    await user.click(within(sidebar).getByRole('link', { name: 'The Joe Budden Network' }));

    expect(await screen.findByRole('main', { name: 'Podcast detail' })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);

    await user.click(screen.getByRole('link', { name: 'Podcaster' }));

    expect(await screen.findByRole('main', { name: 'Podcasts' })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(window.localStorage.getItem(PODCAST_CACHE_KEY)).not.toBeNull();
    expect(window.localStorage.getItem(DETAIL_CACHE_KEY)).not.toBeNull();
  });

  it('shows the navigation indicator during client navigation and hides it when finished', async () => {
    const user = userEvent.setup();
    const { fetchMock, resolveLookup } = stubCatalogAndLookup({ deferredLookup: true });
    renderWithDataRouter(routes);

    await user.click(await screen.findByRole('link', { name: /The Joe Budden Podcast/i }));

    expect(await screen.findByRole('status', { name: 'Loading' })).toBeInTheDocument();

    resolveLookup();

    expect(await screen.findByRole('main', { name: 'Podcast detail' })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole('status', { name: 'Loading' })).not.toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
