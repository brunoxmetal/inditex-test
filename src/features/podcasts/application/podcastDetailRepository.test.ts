import { describe, expect, it } from 'vitest';
import {
  readPodcastDetailCache,
  writePodcastDetailCache,
} from '@/features/podcasts/application/podcastCache';
import { CACHE_TTL_MS } from '@/features/podcasts/application/ttlCache';
import { podcastRepository } from '@/features/podcasts/application/podcastRepository';
import {
  createAppleLookupEpisode,
  createAppleLookupPodcast,
  createApplePodcastEntry,
  createApplePodcastLookup,
  createAppleTopPodcastsFeed,
  createEpisode,
  createPodcastDetail,
  jsonResponse,
  stubFetch,
} from '@/test/fixtures/podcasts';
import type { MockFetch } from '@/test/fixtures/podcasts';

const PODCAST_ID = '1535809341';

const feed = createAppleTopPodcastsFeed([
  createApplePodcastEntry({
    id: PODCAST_ID,
    title: 'The Joe Budden Podcast',
    summary: 'Summary from the RSS catalog',
  }),
]);
const lookup = createApplePodcastLookup(createAppleLookupPodcast(), [createAppleLookupEpisode()]);

function stubDetailFetch(routes: {
  readonly lookup?: unknown;
  readonly feed?: unknown;
}): ReturnType<typeof stubFetch> {
  const implementation: MockFetch = (url) => {
    const decodedUrl = decodeURIComponent(url);

    if (decodedUrl.includes('/lookup')) {
      return routes.lookup === undefined
        ? Promise.reject(new Error('lookup failed'))
        : Promise.resolve(jsonResponse(routes.lookup));
    }

    if (decodedUrl.includes('toppodcasts')) {
      return routes.feed === undefined
        ? Promise.reject(new Error('catalog failed'))
        : Promise.resolve(jsonResponse(routes.feed));
    }

    return Promise.reject(new Error(`Unexpected URL: ${url}`));
  };

  return stubFetch(implementation);
}

describe('podcastRepository.getPodcastDetail', () => {
  it('merges the RSS summary into the lookup detail and caches it by id', async () => {
    const fetchMock = stubDetailFetch({ lookup, feed });

    const detail = await podcastRepository.getPodcastDetail(PODCAST_ID);

    expect(detail).toEqual({
      id: PODCAST_ID,
      title: 'The Joe Budden Podcast',
      author: 'The Joe Budden Network',
      imageUrl: 'https://example.com/artwork-600.jpg',
      summary: 'Summary from the RSS catalog',
      episodeCount: 1,
      episodes: [createEpisode()],
    });
    expect(readPodcastDetailCache(PODCAST_ID)?.value).toEqual(detail);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    await expect(podcastRepository.getPodcastDetail(PODCAST_ID)).resolves.toEqual(detail);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('returns a fresh cached detail without network requests', async () => {
    const cachedDetail = createPodcastDetail({ id: PODCAST_ID, summary: 'Cached summary' });
    writePodcastDetailCache(cachedDetail);
    const fetchMock = stubFetch(() => Promise.reject(new Error('should not be called')));

    await expect(podcastRepository.getPodcastDetail(PODCAST_ID)).resolves.toEqual(cachedDetail);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('refreshes stale cache and falls back to it when the network fails', async () => {
    const staleDetail = createPodcastDetail({ id: PODCAST_ID, summary: 'Stale summary' });
    writePodcastDetailCache(staleDetail, Date.now() - CACHE_TTL_MS);
    stubFetch(() => Promise.reject(new Error('offline')));

    await expect(podcastRepository.getPodcastDetail(PODCAST_ID)).resolves.toEqual(staleDetail);

    stubDetailFetch({ lookup, feed });
    const refreshed = await podcastRepository.getPodcastDetail(PODCAST_ID);

    expect(refreshed.summary).toBe('Summary from the RSS catalog');
  });

  it('deduplicates concurrent detail requests for the same podcast', async () => {
    const fetchMock = stubDetailFetch({ lookup, feed });

    const [first, second] = await Promise.all([
      podcastRepository.getPodcastDetail(PODCAST_ID),
      podcastRepository.getPodcastDetail(PODCAST_ID),
    ]);

    expect(first).toEqual(second);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('keeps the detail available when the RSS catalog fails', async () => {
    stubDetailFetch({ lookup });

    const detail = await podcastRepository.getPodcastDetail(PODCAST_ID);

    expect(detail.summary).toBe('');
    expect(detail.episodes).toHaveLength(1);
  });

  it('propagates network errors when there is no cached detail', async () => {
    stubDetailFetch({});

    await expect(podcastRepository.getPodcastDetail(PODCAST_ID)).rejects.toThrow('lookup failed');
  });
});

describe('podcastRepository.getEpisode', () => {
  it('resolves an episode and its podcast from a fresh cached detail', async () => {
    const cachedDetail = createPodcastDetail({
      id: PODCAST_ID,
      summary: 'Cached summary',
      episodes: [
        createEpisode({ id: '1001', title: 'Episode One' }),
        createEpisode({ id: '1002', title: 'Episode Two' }),
      ],
    });
    writePodcastDetailCache(cachedDetail);
    const fetchMock = stubFetch(() => Promise.reject(new Error('should not be called')));

    await expect(podcastRepository.getEpisode(PODCAST_ID, '1002')).resolves.toEqual({
      podcast: {
        id: PODCAST_ID,
        title: 'Podcast One',
        author: 'Author One',
        imageUrl: 'https://example.com/podcast-one.jpg',
        summary: 'Cached summary',
      },
      episode: cachedDetail.episodes[1],
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns null when the episode does not exist in the cached detail', async () => {
    writePodcastDetailCache(createPodcastDetail({ id: PODCAST_ID }));
    const fetchMock = stubFetch(() => Promise.reject(new Error('should not be called')));

    await expect(podcastRepository.getEpisode(PODCAST_ID, 'missing')).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('loads the detail on a cache miss and reuses it for subsequent lookups', async () => {
    const fetchMock = stubDetailFetch({ lookup, feed });

    const data = await podcastRepository.getEpisode(PODCAST_ID, '1001');

    expect(data?.podcast.summary).toBe('Summary from the RSS catalog');
    expect(data?.episode.title).toBe('Episode One');
    expect(fetchMock).toHaveBeenCalledTimes(2);

    await expect(podcastRepository.getEpisode(PODCAST_ID, '1001')).resolves.toEqual(data);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
