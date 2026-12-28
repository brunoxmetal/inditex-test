import { describe, expect, it } from 'vitest';
import { fetchPodcastDetail, fetchTopPodcasts } from '@/features/podcasts/api/applePodcastsApi';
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

const TOP_PODCASTS_URL = 'https://itunes.apple.com/us/rss/toppodcasts/limit=100/genre=1310/json';
const ALL_ORIGINS_URL = `https://api.allorigins.win/raw?url=${encodeURIComponent(TOP_PODCASTS_URL)}`;
const LOOKUP_URL =
  'https://itunes.apple.com/lookup?id=1535809341&media=podcast&entity=podcastEpisode&limit=20';
const ALL_ORIGINS_LOOKUP_URL = `https://api.allorigins.win/raw?url=${encodeURIComponent(LOOKUP_URL)}`;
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

  it('skips image candidates without a valid URL', async () => {
    stubJsonFetch(
      createAppleTopPodcastsFeed([
        {
          id: { attributes: { 'im:id': '42' } },
          'im:name': { label: 'Fallback image' },
          'im:image': [
            { label: '', attributes: { height: '170' } },
            { label: 'https://example.com/cover.jpg', attributes: { height: '60' } },
          ],
        },
      ]),
    );

    await expect(fetchTopPodcasts()).resolves.toEqual([
      {
        id: '42',
        title: 'Fallback image',
        author: '',
        summary: '',
        imageUrl: 'https://example.com/cover.jpg',
      },
    ]);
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

describe('fetchPodcastDetail', () => {
  it('maps the podcast and its episodes from the lookup payload', async () => {
    const fetchMock = stubJsonFetch(
      createApplePodcastLookup(createAppleLookupPodcast({ trackCount: 66 }), [
        createAppleLookupEpisode(),
        createAppleLookupEpisode({
          id: 1002,
          title: 'Episode Two',
          description: '',
          releaseDate: '',
          trackTimeMillis: null,
          episodeUrl: '',
          previewUrl: 'https://example.com/episodes/two-preview.mp3',
        }),
      ]),
    );

    const detail = await fetchPodcastDetail('1535809341');

    expect(detail).toEqual({
      id: '1535809341',
      title: 'The Joe Budden Podcast',
      author: 'The Joe Budden Network',
      imageUrl: 'https://example.com/artwork-600.jpg',
      summary: '',
      episodeCount: 66,
      episodes: [
        {
          id: '1001',
          title: 'Episode One',
          description: '<p>Episode one description</p>',
          publishedAt: '2026-01-01T10:00:00Z',
          durationMs: 3_725_000,
          audioUrl: 'https://example.com/episodes/one.mp3',
        },
        {
          id: '1002',
          title: 'Episode Two',
          description: '',
          publishedAt: '',
          durationMs: null,
          audioUrl: 'https://example.com/episodes/two-preview.mp3',
        },
      ],
    });
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe(LOOKUP_URL);
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it('accepts fallback fields and skips malformed episodes', async () => {
    stubJsonFetch({
      results: [
        {
          wrapperType: 'track',
          kind: 'podcast',
          collectionId: '42',
          trackName: 'Fallback title',
          artworkUrl100: 'https://example.com/artwork-100.jpg',
          trackCount: -1,
        },
        null,
        { wrapperType: 'podcastEpisode', trackId: 7 },
        {
          wrapperType: 'podcastEpisode',
          trackId: '8',
          trackName: 'Short description',
          shortDescription: '<p>Short</p>',
          previewUrl: 'https://example.com/preview.mp3',
          trackTimeMillis: -1,
        },
      ],
    });

    const detail = await fetchPodcastDetail('42');

    expect(detail).toMatchObject({
      id: '42',
      title: 'Fallback title',
      author: '',
      summary: '',
      imageUrl: 'https://example.com/artwork-100.jpg',
      episodeCount: 1,
    });
    expect(detail.episodes).toEqual([
      {
        id: '8',
        title: 'Short description',
        description: '<p>Short</p>',
        publishedAt: '',
        durationMs: null,
        audioUrl: 'https://example.com/preview.mp3',
      },
    ]);
  });

  it('rejects payloads without a valid podcast result', async () => {
    stubJsonFetch({ results: [] });
    await expect(fetchPodcastDetail('1535809341')).rejects.toThrow(
      'Invalid Apple Podcasts lookup payload',
    );

    stubJsonFetch({ results: ['nope'] });
    await expect(fetchPodcastDetail('1535809341')).rejects.toThrow(
      'Invalid Apple Podcasts lookup payload',
    );

    stubJsonFetch({ results: [{ wrapperType: 'track', kind: 'podcast' }] });
    await expect(fetchPodcastDetail('1535809341')).rejects.toThrow(
      'Invalid Apple Podcasts lookup payload',
    );

    stubJsonFetch({});
    await expect(fetchPodcastDetail('1535809341')).rejects.toThrow(
      'Invalid Apple Podcasts lookup payload',
    );
  });

  it('falls back to the first non-episode result as the podcast', async () => {
    stubJsonFetch({
      results: [
        { wrapperType: 'podcastEpisode', trackId: 1, trackName: 'Episode' },
        { collectionId: '42', trackName: 'Fallback podcast' },
      ],
    });

    await expect(fetchPodcastDetail('42')).resolves.toMatchObject({
      id: '42',
      title: 'Fallback podcast',
      episodes: [expect.objectContaining({ id: '1', title: 'Episode' })],
    });
  });

  it('uses AllOrigins when the direct lookup request fails', async () => {
    const fetchMock = stubFetch((url) =>
      url === LOOKUP_URL
        ? Promise.reject(new Error('blocked'))
        : Promise.resolve(jsonResponse(createApplePodcastLookup(createAppleLookupPodcast(), []))),
    );

    await expect(fetchPodcastDetail('1535809341')).resolves.toMatchObject({
      title: 'The Joe Budden Podcast',
      episodes: [],
    });
    expect(fetchMock).toHaveBeenNthCalledWith(2, ALL_ORIGINS_LOOKUP_URL, expect.anything());
  });
});
