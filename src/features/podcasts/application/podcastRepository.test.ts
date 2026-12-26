import { describe, expect, it } from 'vitest';
import { readPodcastCache, writePodcastCache } from '@/features/podcasts/application/podcastCache';
import { CACHE_TTL_MS } from '@/features/podcasts/application/ttlCache';
import { podcastRepository } from '@/features/podcasts/application/podcastRepository';
import {
  createApplePodcastEntry,
  createAppleTopPodcastsFeed,
  createPodcast,
  jsonResponse,
  stubFetch,
  stubJsonFetch,
} from '@/test/fixtures/podcasts';
import type { MockFetchResponse } from '@/test/fixtures/podcasts';

const feed = createAppleTopPodcastsFeed([
  createApplePodcastEntry({ id: '1', title: 'From Apple' }),
]);
const cachedPodcast = createPodcast({ id: 'cached', title: 'From cache' });

describe('podcastRepository', () => {
  it('returns a fresh cached catalog without network requests', async () => {
    writePodcastCache([cachedPodcast]);
    const fetchMock = stubFetch(() => Promise.reject(new Error('should not be called')));

    await expect(podcastRepository.getTopPodcasts()).resolves.toEqual([cachedPodcast]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('fetches and caches on a miss, then reuses the cache', async () => {
    const fetchMock = stubJsonFetch(feed);

    const first = await podcastRepository.getTopPodcasts();

    expect(first[0]?.title).toBe('From Apple');
    expect(readPodcastCache()?.value).toEqual(first);

    await expect(podcastRepository.getTopPodcasts()).resolves.toEqual(first);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('refreshes stale cache and falls back to it when the network fails', async () => {
    writePodcastCache([cachedPodcast], Date.now() - CACHE_TTL_MS);
    stubFetch(() => Promise.reject(new Error('offline')));

    await expect(podcastRepository.getTopPodcasts()).resolves.toEqual([cachedPodcast]);

    stubJsonFetch(feed);
    const refreshed = await podcastRepository.getTopPodcasts();

    expect(refreshed[0]?.title).toBe('From Apple');
  });

  it('deduplicates concurrent requests', async () => {
    let resolveFetch: ((response: MockFetchResponse) => void) | undefined;
    const fetchMock = stubFetch(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        }),
    );

    const first = podcastRepository.getTopPodcasts();
    const second = podcastRepository.getTopPodcasts();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    resolveFetch?.(jsonResponse(feed));

    await expect(Promise.all([first, second])).resolves.toEqual([
      [expect.objectContaining({ title: 'From Apple' })],
      [expect.objectContaining({ title: 'From Apple' })],
    ]);
  });

  it('propagates network errors when there is no cached catalog', async () => {
    stubFetch(() => Promise.reject(new Error('offline')));

    await expect(podcastRepository.getTopPodcasts()).rejects.toThrow('offline');
  });
});
