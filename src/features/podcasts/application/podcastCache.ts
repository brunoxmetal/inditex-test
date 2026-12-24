import type { Podcast } from '@/features/podcasts/domain/podcast';
import { storage } from '@/shared/lib/storage';

export const PODCAST_CACHE_KEY = 'podcaster:podcasts:v1';
export const PODCAST_CACHE_SCHEMA_VERSION = 1;
export const PODCAST_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

interface PodcastCacheEntry {
  readonly schemaVersion: number;
  readonly fetchedAt: string;
  readonly podcasts: readonly Podcast[];
}

interface ParsedCacheEntry {
  readonly fetchedAtMs: number;
  readonly podcasts: readonly Podcast[];
}

export interface CachedPodcastCatalog {
  readonly podcasts: readonly Podcast[];
  readonly isFresh: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isPodcast(value: unknown): value is Podcast {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.author === 'string' &&
    typeof value.imageUrl === 'string' &&
    typeof value.summary === 'string'
  );
}

function isPodcastArray(value: unknown): value is readonly Podcast[] {
  return Array.isArray(value) && value.every(isPodcast);
}

function parseCacheEntry(raw: string): ParsedCacheEntry | null {
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw) as unknown;
  } catch {
    return null;
  }

  if (
    !isRecord(parsed) ||
    parsed.schemaVersion !== PODCAST_CACHE_SCHEMA_VERSION ||
    typeof parsed.fetchedAt !== 'string' ||
    !isPodcastArray(parsed.podcasts)
  ) {
    return null;
  }

  const fetchedAtMs = Date.parse(parsed.fetchedAt);

  if (Number.isNaN(fetchedAtMs)) {
    return null;
  }

  return { fetchedAtMs, podcasts: parsed.podcasts };
}

export function readPodcastCache(now = Date.now()): CachedPodcastCatalog | null {
  const raw = storage.getItem(PODCAST_CACHE_KEY);

  if (!raw) {
    return null;
  }

  const entry = parseCacheEntry(raw);

  if (!entry) {
    storage.removeItem(PODCAST_CACHE_KEY);
    return null;
  }

  return {
    podcasts: entry.podcasts,
    isFresh: now - entry.fetchedAtMs < PODCAST_CACHE_TTL_MS,
  };
}

export function writePodcastCache(podcasts: readonly Podcast[], now = Date.now()): void {
  const entry: PodcastCacheEntry = {
    schemaVersion: PODCAST_CACHE_SCHEMA_VERSION,
    fetchedAt: new Date(now).toISOString(),
    podcasts,
  };

  storage.setItem(PODCAST_CACHE_KEY, JSON.stringify(entry));
}
