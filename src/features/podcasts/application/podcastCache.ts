import { readCache, writeCache } from '@/features/podcasts/application/ttlCache';
import type { CachedValue } from '@/features/podcasts/application/ttlCache';
import { isPodcast } from '@/features/podcasts/domain/podcast';
import type { Podcast } from '@/features/podcasts/domain/podcast';

export const PODCAST_CACHE_KEY = 'podcaster:podcasts:v1';

export type CachedPodcastCatalog = CachedValue<readonly Podcast[]>;

function isPodcastList(value: unknown): value is readonly Podcast[] {
  return Array.isArray(value) && value.every((podcast: unknown) => isPodcast(podcast));
}

export function readPodcastCache(now = Date.now()): CachedPodcastCatalog | null {
  return readCache(PODCAST_CACHE_KEY, isPodcastList, now);
}

export function writePodcastCache(podcasts: readonly Podcast[], now = Date.now()): void {
  writeCache(PODCAST_CACHE_KEY, podcasts, now);
}
