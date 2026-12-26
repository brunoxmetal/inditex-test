import type { Episode } from '@/features/podcasts/domain/episode';
import type { Podcast } from '@/features/podcasts/domain/podcast';

export interface EpisodeDetail {
  readonly podcast: Podcast;
  readonly episode: Episode;
}
