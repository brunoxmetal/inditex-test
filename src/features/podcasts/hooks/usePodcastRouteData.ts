import { useLoaderData } from 'react-router-dom';
import type {
  episodeLoader,
  podcastDetailLoader,
} from '@/features/podcasts/application/podcastLoaders';
import type { EpisodeDetail } from '@/features/podcasts/domain/episodeDetail';
import type { PodcastDetail } from '@/features/podcasts/domain/podcastDetail';

export function usePodcastDetail(): PodcastDetail | null {
  return useLoaderData<typeof podcastDetailLoader>();
}

export function useEpisode(): EpisodeDetail | null {
  return useLoaderData<typeof episodeLoader>();
}
