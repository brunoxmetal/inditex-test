import { PodcastCatalogContext } from '@/features/podcasts/context/PodcastCatalogContext';
import type { PodcastCatalogProviderProps } from './PodcastCatalogProvider.types';

export function PodcastCatalogProvider({ podcasts, children }: PodcastCatalogProviderProps) {
  return (
    <PodcastCatalogContext.Provider value={podcasts}>{children}</PodcastCatalogContext.Provider>
  );
}
