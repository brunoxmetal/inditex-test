import { fetchTopPodcasts } from '@/features/podcasts/api/applePodcastsApi';
import type { TopPodcastsRequestOptions } from '@/features/podcasts/api/applePodcastsApi';
import type { Podcast } from '@/features/podcasts/domain/podcast';

export interface PodcastRepository {
  getTopPodcasts(options?: TopPodcastsRequestOptions): Promise<readonly Podcast[]>;
}

export const podcastRepository: PodcastRepository = {
  getTopPodcasts(options = {}) {
    return fetchTopPodcasts(options);
  },
};
