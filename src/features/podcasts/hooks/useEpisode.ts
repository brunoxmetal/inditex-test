import { useLoaderData } from 'react-router-dom';
import type { episodeLoader } from '@/features/podcasts/application/episodeLoader';
import type { EpisodeDetail } from '@/features/podcasts/domain/episodeDetail';

export function useEpisode(): EpisodeDetail | null {
  return useLoaderData<typeof episodeLoader>();
}
