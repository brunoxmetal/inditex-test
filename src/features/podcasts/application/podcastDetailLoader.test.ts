import type { LoaderFunctionArgs } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { podcastDetailLoader } from '@/features/podcasts/application/podcastDetailLoader';
import {
  createAppleLookupEpisode,
  createAppleLookupPodcast,
  createApplePodcastEntry,
  createApplePodcastLookup,
  createAppleTopPodcastsFeed,
  stubFetch,
  stubJsonFetch,
} from '@/test/fixtures/podcasts';

function createLoaderArgs(podcastId?: string): LoaderFunctionArgs {
  const url = new URL(`http://localhost/podcast/${podcastId ?? ''}`);

  return {
    params: podcastId ? { podcastId } : {},
    request: new Request(url),
    url,
    pattern: '/podcast/:podcastId',
    context: undefined,
  };
}

describe('podcastDetailLoader', () => {
  it('returns null when the route has no podcast id', async () => {
    const fetchMock = stubJsonFetch({});

    await expect(podcastDetailLoader(createLoaderArgs())).resolves.toBeNull();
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

    const detail = await podcastDetailLoader(createLoaderArgs('1535809341'));

    expect(detail?.summary).toBe('RSS summary');
    expect(detail?.episodes[0]?.title).toBe('Episode One');
  });

  it('logs errors and returns null when loading fails', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    stubFetch(() => Promise.reject(new Error('network down')));

    await expect(podcastDetailLoader(createLoaderArgs('1535809341'))).resolves.toBeNull();
    expect(errorSpy).toHaveBeenCalledWith('Failed to load podcast detail', expect.any(Error));
  });
});
