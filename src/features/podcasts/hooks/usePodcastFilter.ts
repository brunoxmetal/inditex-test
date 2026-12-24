import { useMemo, useState } from 'react';
import { filterPodcasts } from '@/features/podcasts/domain/filterPodcasts';
import type { Podcast } from '@/features/podcasts/domain/podcast';

export interface PodcastFilterResult {
  readonly query: string;
  readonly setQuery: (query: string) => void;
  readonly filteredPodcasts: readonly Podcast[];
}

export function usePodcastFilter(podcasts: readonly Podcast[]): PodcastFilterResult {
  const [query, setQuery] = useState('');

  const filteredPodcasts = useMemo(() => filterPodcasts(podcasts, query), [podcasts, query]);

  return { query, setQuery, filteredPodcasts };
}
