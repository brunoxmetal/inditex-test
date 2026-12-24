import { normalizeText } from '@/shared/lib/normalizeText';
import type { Podcast } from './podcast';

export function filterPodcasts(podcasts: readonly Podcast[], query: string): readonly Podcast[] {
  const normalizedQuery = normalizeText(query);

  if (normalizedQuery.length === 0) {
    return podcasts;
  }

  return podcasts.filter((podcast) => {
    const title = normalizeText(podcast.title);
    const author = normalizeText(podcast.author);

    return title.includes(normalizedQuery) || author.includes(normalizedQuery);
  });
}
