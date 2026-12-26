import { readCache, writeCache } from '@/features/podcasts/application/ttlCache';
import type { CachedValue } from '@/features/podcasts/application/ttlCache';
import { isPodcast } from '@/features/podcasts/domain/podcast';
import type { Podcast } from '@/features/podcasts/domain/podcast';
import { isPodcastDetail } from '@/features/podcasts/domain/podcastDetail';
import type { PodcastDetail } from '@/features/podcasts/domain/podcastDetail';

export const PODCAST_CACHE_KEY = 'podcaster:podcasts:v1';

const PODCAST_DETAIL_CACHE_KEY_PREFIX = 'podcaster:v1:podcast:';

export type CachedPodcastCatalog = CachedValue<readonly Podcast[]>;
export type CachedPodcastDetail = CachedValue<PodcastDetail>;

function isPodcastList(value: unknown): value is readonly Podcast[] {
  return Array.isArray(value) && value.every((podcast: unknown) => isPodcast(podcast));
}

export function getPodcastDetailCacheKey(podcastId: string): string {
  return `${PODCAST_DETAIL_CACHE_KEY_PREFIX}${podcastId}`;
}

export function readPodcastCache(now = Date.now()): CachedPodcastCatalog | null {
  return readCache(PODCAST_CACHE_KEY, isPodcastList, now);
}

export function writePodcastCache(podcasts: readonly Podcast[], now = Date.now()): void {
  writeCache(PODCAST_CACHE_KEY, podcasts, now);
}

export function readPodcastDetailCache(
  podcastId: string,
  now = Date.now(),
): CachedPodcastDetail | null {
  const validate = (value: unknown): value is PodcastDetail =>
    isPodcastDetail(value) && value.id === podcastId;

  return readCache(getPodcastDetailCacheKey(podcastId), validate, now);
}

export function writePodcastDetailCache(podcast: PodcastDetail, now = Date.now()): void {
  writeCache(getPodcastDetailCacheKey(podcast.id), podcast, now);
}
