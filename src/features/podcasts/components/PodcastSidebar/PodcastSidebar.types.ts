import type { Podcast } from '@/features/podcasts/domain/podcast';

export interface PodcastSidebarProps {
  readonly podcast: Podcast;
  readonly headingLevel?: 'h1' | 'h2';
}
