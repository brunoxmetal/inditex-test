import type { LoaderFunctionArgs } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { writePodcastDetailCache } from '@/features/podcasts/application/podcastDetailCache';
import { episodeLoader } from '@/features/podcasts/application/episodeLoader';
import { createPodcastDetail, stubFetch } from '@/test/fixtures/podcasts';

function createLoaderArgs(podcastId?: string, episodeId?: string): LoaderFunctionArgs {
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

describe('episodeLoader', () => {
  it('returns null when route params are missing', async () => {
    const fetchMock = stubFetch(() => Promise.reject(new Error('should not be called')));

    await expect(episodeLoader(createLoaderArgs())).resolves.toBeNull();
    await expect(episodeLoader(createLoaderArgs('1'))).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('loads the requested episode from the detail cache', async () => {
    writePodcastDetailCache(createPodcastDetail());

    const data = await episodeLoader(createLoaderArgs('1', '1001'));

    expect(data?.podcast.id).toBe('1');
    expect(data?.episode.title).toBe('Episode One');
  });

  it('logs errors and returns null when loading fails', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    stubFetch(() => Promise.reject(new Error('network down')));

    await expect(episodeLoader(createLoaderArgs('1', '1001'))).resolves.toBeNull();
    expect(errorSpy).toHaveBeenCalledWith('Failed to load podcast episode', expect.any(Error));
  });
});
