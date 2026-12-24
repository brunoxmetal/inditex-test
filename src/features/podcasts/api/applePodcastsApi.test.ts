import { describe, expect, it } from 'vitest';
import { fetchTopPodcasts } from '@/features/podcasts/api/applePodcastsApi';
import {
  createApplePodcastEntry,
  createAppleTopPodcastsFeed,
  jsonResponse,
  stubFetch,
  stubJsonFetch,
} from '@/test/fixtures/podcasts';

const TOP_PODCASTS_URL = 'https://itunes.apple.com/us/rss/toppodcasts/limit=100/genre=1310/json';
const ALL_ORIGINS_URL = `https://api.allorigins.win/raw?url=${encodeURIComponent(TOP_PODCASTS_URL)}`;
const feed = createAppleTopPodcastsFeed([
  createApplePodcastEntry({ imageBaseUrl: 'https://example.com/joe' }),
]);

describe('fetchTopPodcasts', () => {
  it('loads and maps entries using the largest image', async () => {
    const fetchMock = stubJsonFetch(feed);

    const podcasts = await fetchTopPodcasts();

    expect(podcasts).toEqual([
      {
        id: '1535809341',
        title: 'The Joe Budden Podcast',
        author: 'The Joe Budden Network',
        summary: 'Tune into Joe Budden and his friends.',
        imageUrl: 'https://example.com/joe/170x170bb.png',
      },
    ]);
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe(TOP_PODCASTS_URL);
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it('normalizes single entries and handles empty or malformed feeds', async () => {
    stubJsonFetch({ feed: { entry: createApplePodcastEntry({ title: 'Song Exploder' }) } });
    expect((await fetchTopPodcasts())[0]?.title).toBe('Song Exploder');

    stubJsonFetch({ feed: {} });
    await expect(fetchTopPodcasts()).resolves.toEqual([]);

    stubJsonFetch(
      createAppleTopPodcastsFeed([
        null,
        { id: { attributes: {} }, 'im:name': { label: 'Missing id' } },
        { id: { attributes: { 'im:id': '42' } }, 'im:name': { label: 'Minimal' } },
      ]),
    );
    await expect(fetchTopPodcasts()).resolves.toEqual([
      { id: '42', title: 'Minimal', author: '', summary: '', imageUrl: '' },
    ]);
  });

  it('rejects malformed payloads', async () => {
    stubJsonFetch({ feed: 'nope' });
    await expect(fetchTopPodcasts()).rejects.toThrow('Invalid Apple Podcasts feed payload');
  });

  it('uses AllOrigins when the direct Apple request fails', async () => {
    const fetchMock = stubFetch((url) =>
      url === TOP_PODCASTS_URL
        ? Promise.reject(new Error('blocked'))
        : Promise.resolve(jsonResponse(feed)),
    );

    await expect(fetchTopPodcasts()).resolves.toHaveLength(1);
    expect(fetchMock).toHaveBeenNthCalledWith(2, ALL_ORIGINS_URL, expect.anything());
  });

  it('propagates the error when both endpoints fail', async () => {
    stubFetch(() => Promise.reject(new Error('offline')));
    await expect(fetchTopPodcasts()).rejects.toThrow('offline');
  });
});
