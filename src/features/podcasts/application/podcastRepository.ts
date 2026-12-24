import { fetchTopPodcasts } from '@/features/podcasts/api/applePodcastsApi';
import type { TopPodcastsRequestOptions } from '@/features/podcasts/api/applePodcastsApi';
import { readPodcastCache, writePodcastCache } from '@/features/podcasts/application/podcastCache';
import type { Podcast } from '@/features/podcasts/domain/podcast';

export interface PodcastRepository {
  getTopPodcasts(options?: TopPodcastsRequestOptions): Promise<readonly Podcast[]>;
}

let inflightRequest: Promise<readonly Podcast[]> | null = null;

function requestTopPodcasts(options: TopPodcastsRequestOptions): Promise<readonly Podcast[]> {
  inflightRequest ??= fetchTopPodcasts(options).finally(() => {
    inflightRequest = null;
  });

  return inflightRequest;
}

export const podcastRepository: PodcastRepository = {
  async getTopPodcasts(options = {}) {
    const cached = readPodcastCache();

    if (cached?.isFresh) {
      return cached.podcasts;
    }

    try {
      const podcasts = await requestTopPodcasts(options);
      writePodcastCache(podcasts);
      return podcasts;
    } catch (error) {
      if (cached) {
        return cached.podcasts;
      }

      throw error;
    }
  },
};
