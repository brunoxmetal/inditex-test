import { fetchPodcastDetail, fetchTopPodcasts } from '@/features/podcasts/api/applePodcastsApi';
import type { PodcastRequestOptions } from '@/features/podcasts/api/applePodcastsApi';
import { readPodcastCache, writePodcastCache } from '@/features/podcasts/application/podcastCache';
import {
  readPodcastDetailCache,
  writePodcastDetailCache,
} from '@/features/podcasts/application/podcastDetailCache';
import type { CachedValue } from '@/features/podcasts/application/ttlCache';
import type { EpisodeDetail } from '@/features/podcasts/domain/episodeDetail';
import type { Podcast } from '@/features/podcasts/domain/podcast';
import type { PodcastDetail } from '@/features/podcasts/domain/podcastDetail';

export interface PodcastRepository {
  getTopPodcasts(options?: PodcastRequestOptions): Promise<readonly Podcast[]>;
  getPodcastDetail(podcastId: string, options?: PodcastRequestOptions): Promise<PodcastDetail>;
  getEpisode(
    podcastId: string,
    episodeId: string,
    options?: PodcastRequestOptions,
  ): Promise<EpisodeDetail | null>;
}

const inflightTopPodcasts = new Map<string, Promise<readonly Podcast[]>>();
const inflightPodcastDetails = new Map<string, Promise<PodcastDetail>>();

function dedupeRequests<K, T>(
  inflight: Map<K, Promise<T>>,
  key: K,
  request: () => Promise<T>,
): Promise<T> {
  const existing = inflight.get(key);
  if (existing) return existing;

  const pending = request().finally(() => inflight.delete(key));
  inflight.set(key, pending);
  return pending;
}

async function loadWithCache<T>(
  cached: CachedValue<T> | null,
  load: () => Promise<T>,
  save: (value: T) => void,
): Promise<T> {
  if (cached?.isFresh) return cached.value;

  try {
    const value = await load();
    save(value);
    return value;
  } catch (error) {
    if (cached) return cached.value;
    throw error;
  }
}

function loadTopPodcasts(options: PodcastRequestOptions = {}): Promise<readonly Podcast[]> {
  return loadWithCache(
    readPodcastCache(),
    () => dedupeRequests(inflightTopPodcasts, 'top', () => fetchTopPodcasts(options)),
    writePodcastCache,
  );
}

function loadPodcastDetail(
  podcastId: string,
  options: PodcastRequestOptions = {},
): Promise<PodcastDetail> {
  return loadWithCache(
    readPodcastDetailCache(podcastId),
    async () => {
      const [detail, catalog] = await Promise.all([
        dedupeRequests(inflightPodcastDetails, podcastId, () =>
          fetchPodcastDetail(podcastId, options),
        ),
        // Detail remains usable when the RSS catalog is unavailable.
        loadTopPodcasts(options).catch((): readonly Podcast[] => []),
      ]);
      const summary = catalog.find((podcast) => podcast.id === podcastId)?.summary ?? '';
      return { ...detail, summary };
    },
    writePodcastDetailCache,
  );
}

function toPodcast(detail: PodcastDetail): Podcast {
  const { id, title, author, imageUrl, summary } = detail;
  return { id, title, author, imageUrl, summary };
}

async function loadEpisode(
  podcastId: string,
  episodeId: string,
  options: PodcastRequestOptions = {},
): Promise<EpisodeDetail | null> {
  const detail = await loadPodcastDetail(podcastId, options);
  const episode = detail.episodes.find((item) => item.id === episodeId);

  return episode ? { podcast: toPodcast(detail), episode } : null;
}

export const podcastRepository: PodcastRepository = {
  getTopPodcasts: loadTopPodcasts,
  getPodcastDetail: loadPodcastDetail,
  getEpisode: loadEpisode,
};
