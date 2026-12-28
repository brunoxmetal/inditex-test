import type { Episode } from '@/features/podcasts/domain/episode';
import type { Podcast } from '@/features/podcasts/domain/podcast';
import type { PodcastDetail } from '@/features/podcasts/domain/podcastDetail';
import { fetchJson } from '@/shared/lib/httpClient';
import { isRecord } from '@/shared/lib/isRecord';

const TOP_PODCASTS_ENDPOINT =
  'https://itunes.apple.com/us/rss/toppodcasts/limit=100/genre=1310/json';
const PODCAST_LOOKUP_ENDPOINT = 'https://itunes.apple.com/lookup';
const PODCAST_LOOKUP_QUERY = 'media=podcast&entity=podcastEpisode&limit=20';
const ALL_ORIGINS_RAW_ENDPOINT = 'https://api.allorigins.win/raw?url=';
const ENTRY_ID_KEY = 'im:id';
const PODCAST_EPISODE_KIND = 'podcastEpisode';

export interface PodcastRequestOptions {
  readonly signal?: AbortSignal;
}

function pickText(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === 'string' && value.length > 0) {
      return value;
    }
  }

  return '';
}

function readIdentifier(value: unknown): string | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }

  return pickText(value) || null;
}

function readNestedLabel(value: unknown, key: string): string {
  const nested = isRecord(value) ? value[key] : null;
  return isRecord(nested) ? pickText(nested.label) : '';
}

function readEntryId(entry: Record<string, unknown>): string | null {
  const id = isRecord(entry.id) ? entry.id : null;
  const attributes = id && isRecord(id.attributes) ? id.attributes : null;
  return attributes ? pickText(attributes[ENTRY_ID_KEY]) || null : null;
}

function readImageUrl(entry: Record<string, unknown>): string {
  const rawImages = entry['im:image'];
  const images = Array.isArray(rawImages) ? rawImages : [rawImages];
  let bestUrl = '';
  let bestHeight = -1;

  for (const image of images) {
    if (!isRecord(image)) {
      continue;
    }

    const url = pickText(image.label);

    if (!url) {
      continue;
    }

    const attributes = isRecord(image.attributes) ? image.attributes : {};
    const height = Number.parseInt(pickText(attributes.height), 10) || 0;

    if (height > bestHeight) {
      bestHeight = height;
      bestUrl = url;
    }
  }

  return bestUrl;
}

function mapEntry(entry: unknown): Podcast | null {
  if (!isRecord(entry)) {
    return null;
  }

  const id = readEntryId(entry);
  const title = readNestedLabel(entry, 'im:name');

  if (!id || !title) {
    return null;
  }

  return {
    id,
    title,
    author: readNestedLabel(entry, 'im:artist'),
    summary: readNestedLabel(entry, 'summary'),
    imageUrl: readImageUrl(entry),
  };
}

function normalizeEntries(entry: unknown): readonly unknown[] {
  return Array.isArray(entry) ? entry : isRecord(entry) ? [entry] : [];
}

function mapApplePodcastFeed(payload: unknown): readonly Podcast[] {
  const feed = isRecord(payload) ? payload.feed : null;
  if (!isRecord(feed)) throw new Error('Invalid Apple Podcasts feed payload');

  return normalizeEntries(feed.entry)
    .map(mapEntry)
    .filter((podcast): podcast is Podcast => podcast !== null);
}

function readDurationMs(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}

function readEpisodeCount(value: unknown): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : null;
}

function isEpisodeResult(result: Record<string, unknown>): boolean {
  return result.wrapperType === PODCAST_EPISODE_KIND || result.kind === PODCAST_EPISODE_KIND;
}

function mapLookupPodcast(result: Record<string, unknown>): Podcast | null {
  const id = readIdentifier(result.collectionId);
  const title = pickText(result.collectionName, result.trackName);

  if (!id || !title) {
    return null;
  }

  return {
    id,
    title,
    author: pickText(result.artistName),
    summary: '',
    imageUrl: pickText(result.artworkUrl600, result.artworkUrl160, result.artworkUrl100),
  };
}

function mapLookupEpisode(result: Record<string, unknown>): Episode | null {
  const id = readIdentifier(result.trackId);
  const title = pickText(result.trackName);

  if (!id || !title) {
    return null;
  }

  return {
    id,
    title,
    description: pickText(result.description, result.shortDescription),
    publishedAt: pickText(result.releaseDate),
    durationMs: readDurationMs(result.trackTimeMillis),
    audioUrl: pickText(result.episodeUrl, result.previewUrl),
  };
}

function mapApplePodcastLookup(payload: unknown): PodcastDetail {
  const results =
    isRecord(payload) && Array.isArray(payload.results) ? payload.results.filter(isRecord) : [];
  const podcastResult =
    results.find((result) => result.kind === 'podcast') ??
    results.find((result) => !isEpisodeResult(result));
  const podcast = podcastResult ? mapLookupPodcast(podcastResult) : null;
  if (!podcast) throw new Error('Invalid Apple Podcasts lookup payload');

  const episodes = results
    .filter(isEpisodeResult)
    .map(mapLookupEpisode)
    .filter((episode): episode is Episode => episode !== null);
  const episodeCount = readEpisodeCount(podcastResult?.trackCount) ?? episodes.length;

  return { ...podcast, episodeCount, episodes };
}

function requestJson(url: string, options: PodcastRequestOptions): Promise<unknown> {
  return fetchJson(url, {
    fallbackUrl: `${ALL_ORIGINS_RAW_ENDPOINT}${encodeURIComponent(url)}`,
    ...(options.signal ? { signal: options.signal } : {}),
  });
}

export async function fetchTopPodcasts(
  options: PodcastRequestOptions = {},
): Promise<readonly Podcast[]> {
  return mapApplePodcastFeed(await requestJson(TOP_PODCASTS_ENDPOINT, options));
}

export async function fetchPodcastDetail(
  podcastId: string,
  options: PodcastRequestOptions = {},
): Promise<PodcastDetail> {
  const url = `${PODCAST_LOOKUP_ENDPOINT}?id=${encodeURIComponent(podcastId)}&${PODCAST_LOOKUP_QUERY}`;
  return mapApplePodcastLookup(await requestJson(url, options));
}
