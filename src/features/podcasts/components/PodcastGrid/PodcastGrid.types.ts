import type { Podcast } from '@/features/podcasts/domain/podcast';

export interface PodcastGridProps {
  readonly podcasts: readonly Podcast[];
}
