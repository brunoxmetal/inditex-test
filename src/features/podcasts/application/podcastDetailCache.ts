import { readCache, writeCache } from '@/features/podcasts/application/ttlCache';
import type { CachedValue } from '@/features/podcasts/application/ttlCache';
import { isPodcastDetail } from '@/features/podcasts/domain/podcastDetail';
import type { PodcastDetail } from '@/features/podcasts/domain/podcastDetail';

const PODCAST_DETAIL_CACHE_KEY_PREFIX = 'podcaster:v1:podcast:';

export type CachedPodcastDetail = CachedValue<PodcastDetail>;

export function getPodcastDetailCacheKey(podcastId: string): string {
  return `${PODCAST_DETAIL_CACHE_KEY_PREFIX}${podcastId}`;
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
