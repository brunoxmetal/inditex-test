import type { Episode } from '@/features/podcasts/domain/episode';

export interface EpisodeListProps {
  readonly podcastId: string;
  readonly episodes: readonly Episode[];
}
