import type { LoaderFunctionArgs } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { writePodcastDetailCache } from '@/features/podcasts/application/podcastCache';
import { episodeLoader, podcastDetailLoader } from '@/features/podcasts/application/podcastLoaders';
import {
  createAppleLookupEpisode,
  createAppleLookupPodcast,
  createApplePodcastEntry,
  createApplePodcastLookup,
  createAppleTopPodcastsFeed,
  createPodcastDetail,
  stubFetch,
  stubJsonFetch,
} from '@/test/fixtures/podcasts';

function createDetailLoaderArgs(podcastId?: string): LoaderFunctionArgs {
  const url = new URL(`http://localhost/podcast/${podcastId ?? ''}`);

  return {
    params: podcastId ? { podcastId } : {},
    request: new Request(url),
    url,
    pattern: '/podcast/:podcastId',
    context: undefined,
  };
}

function createEpisodeLoaderArgs(podcastId?: string, episodeId?: string): LoaderFunctionArgs {
  const url = new URL(`http://localhost/podcast/${podcastId ?? ''}/episode/${episodeId ?? ''}`);

  return {
    params: {
      ...(podcastId ? { podcastId } : {}),
      ...(episodeId ? { episodeId } : {}),
    },
    request: new Request(url),
    url,
    pattern: '/podcast/:podcastId/episode/:episodeId',
    context: undefined,
  };
}

describe('podcastDetailLoader', () => {
  it('returns null when the route has no podcast id', async () => {
    const fetchMock = stubJsonFetch({});

    await expect(podcastDetailLoader(createDetailLoaderArgs())).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('loads the detail with the catalog summary', async () => {
    stubFetch((url) =>
      Promise.resolve({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve(
            url.includes('/lookup')
              ? createApplePodcastLookup(createAppleLookupPodcast(), [createAppleLookupEpisode()])
              : createAppleTopPodcastsFeed([
                  createApplePodcastEntry({
                    id: '1535809341',
                    summary: 'RSS summary',
                  }),
                ]),
          ),
      }),
    );

    const detail = await podcastDetailLoader(createDetailLoaderArgs('1535809341'));

    expect(detail?.summary).toBe('RSS summary');
    expect(detail?.episodes[0]?.title).toBe('Episode One');
  });

  it('logs errors and returns null when loading fails', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    stubFetch(() => Promise.reject(new Error('network down')));

    await expect(podcastDetailLoader(createDetailLoaderArgs('1535809341'))).resolves.toBeNull();
    expect(errorSpy).toHaveBeenCalledWith('Failed to load podcast detail', expect.any(Error));
  });
});

describe('episodeLoader', () => {
  it('returns null when route params are missing', async () => {
    const fetchMock = stubFetch(() => Promise.reject(new Error('should not be called')));

    await expect(episodeLoader(createEpisodeLoaderArgs())).resolves.toBeNull();
    await expect(episodeLoader(createEpisodeLoaderArgs('1'))).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('loads the requested episode from the detail cache', async () => {
    writePodcastDetailCache(createPodcastDetail());

    const data = await episodeLoader(createEpisodeLoaderArgs('1', '1001'));

    expect(data?.podcast.id).toBe('1');
    expect(data?.episode.title).toBe('Episode One');
  });

  it('logs errors and returns null when loading fails', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    stubFetch(() => Promise.reject(new Error('network down')));

    await expect(episodeLoader(createEpisodeLoaderArgs('1', '1001'))).resolves.toBeNull();
    expect(errorSpy).toHaveBeenCalledWith('Failed to load podcast episode', expect.any(Error));
  });
});
