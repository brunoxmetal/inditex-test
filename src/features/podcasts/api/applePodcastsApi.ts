import type { Podcast } from '@/features/podcasts/domain/podcast';
import { fetchJson } from '@/shared/lib/httpClient';

const TOP_PODCASTS_ENDPOINT =
  'https://itunes.apple.com/us/rss/toppodcasts/limit=100/genre=1310/json';
const ALL_ORIGINS_RAW_ENDPOINT = 'https://api.allorigins.win/raw?url=';
const ENTRY_ID_KEY = 'im:id';

export interface TopPodcastsRequestOptions {
  readonly signal?: AbortSignal;
}

interface ImageCandidate {
  readonly url: string;
  readonly height: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readNestedLabel(value: unknown, key: string): string | null {
  if (!isRecord(value)) {
    return null;
  }

  const nested = value[key];

  if (!isRecord(nested) || typeof nested.label !== 'string') {
    return null;
  }

  return nested.label;
}

function readEntryId(entry: Record<string, unknown>): string | null {
  const id = entry.id;

  if (!isRecord(id)) {
    return null;
  }

  const attributes = id.attributes;

  if (!isRecord(attributes)) {
    return null;
  }

  const value = attributes[ENTRY_ID_KEY];

  return typeof value === 'string' && value.length > 0 ? value : null;
}

function readImageCandidates(entry: Record<string, unknown>): readonly ImageCandidate[] {
  const rawImages = entry['im:image'];
  const images = Array.isArray(rawImages) ? rawImages : isRecord(rawImages) ? [rawImages] : [];

  return images.flatMap((image) => {
    if (!isRecord(image) || typeof image.label !== 'string') {
      return [];
    }

    const attributes = image.attributes;
    const rawHeight = isRecord(attributes) ? attributes.height : undefined;
    const parsedHeight = typeof rawHeight === 'string' ? Number.parseInt(rawHeight, 10) : 0;

    return [
      {
        url: image.label,
        height: Number.isNaN(parsedHeight) ? 0 : parsedHeight,
      },
    ];
  });
}

function readImageUrl(entry: Record<string, unknown>): string {
  let best: ImageCandidate | undefined;

  for (const candidate of readImageCandidates(entry)) {
    if (!best || candidate.height > best.height) {
      best = candidate;
    }
  }

  return best?.url ?? '';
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
    author: readNestedLabel(entry, 'im:artist') ?? '',
    summary: readNestedLabel(entry, 'summary') ?? '',
    imageUrl: readImageUrl(entry),
  };
}

function normalizeEntries(entry: unknown): readonly unknown[] {
  if (Array.isArray(entry)) {
    return entry;
  }

  return isRecord(entry) ? [entry] : [];
}

function mapApplePodcastFeed(payload: unknown): readonly Podcast[] {
  if (!isRecord(payload)) {
    throw new Error('Invalid Apple Podcasts feed payload');
  }

  const feed = payload.feed;

  if (!isRecord(feed)) {
    throw new Error('Invalid Apple Podcasts feed payload');
  }

  return normalizeEntries(feed.entry)
    .map(mapEntry)
    .filter((podcast): podcast is Podcast => podcast !== null);
}

function toAllOriginsUrl(url: string): string {
  return `${ALL_ORIGINS_RAW_ENDPOINT}${encodeURIComponent(url)}`;
}

export async function fetchTopPodcasts(
  options: TopPodcastsRequestOptions = {},
): Promise<readonly Podcast[]> {
  const payload = await fetchJson(TOP_PODCASTS_ENDPOINT, {
    fallbackUrl: toAllOriginsUrl(TOP_PODCASTS_ENDPOINT),
    ...(options.signal ? { signal: options.signal } : {}),
  });

  return mapApplePodcastFeed(payload);
}
