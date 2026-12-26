import { createContext, useContext } from 'react';
import type { Podcast } from '@/features/podcasts/domain/podcast';

export const PodcastCatalogContext = createContext<readonly Podcast[] | null>(null);

export function usePodcasts(): readonly Podcast[] {
  const podcasts = useContext(PodcastCatalogContext);

  if (!podcasts) {
    throw new Error('usePodcasts must be used within a PodcastCatalogContext provider');
  }

  return podcasts;
}
