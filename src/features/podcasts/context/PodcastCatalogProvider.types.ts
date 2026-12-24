import type { ReactNode } from 'react';
import type { Podcast } from '@/features/podcasts/domain/podcast';

export interface PodcastCatalogProviderProps {
  readonly podcasts: readonly Podcast[];
  readonly children: ReactNode;
}
