import { useLoaderData } from 'react-router-dom';
import type { podcastDetailLoader } from '@/features/podcasts/application/podcastDetailLoader';
import type { PodcastDetail } from '@/features/podcasts/domain/podcastDetail';

export function usePodcastDetail(): PodcastDetail | null {
  return useLoaderData<typeof podcastDetailLoader>();
}
