import { vi } from 'vitest';
import type { Episode } from '@/features/podcasts/domain/episode';
import type { EpisodeDetail } from '@/features/podcasts/domain/episodeDetail';
import type { Podcast } from '@/features/podcasts/domain/podcast';
import type { PodcastDetail } from '@/features/podcasts/domain/podcastDetail';

export function createPodcast(overrides: Partial<Podcast> = {}): Podcast {
  return {
    id: '1',
    title: 'Podcast One',
    author: 'Author One',
    imageUrl: 'https://example.com/podcast-one.jpg',
    summary: 'Summary one',
    ...overrides,
  };
}

export function createEpisode(overrides: Partial<Episode> = {}): Episode {
  return {
    id: '1001',
    title: 'Episode One',
    description: '<p>Episode one description</p>',
    publishedAt: '2026-01-01T10:00:00Z',
    durationMs: 3_725_000,
    audioUrl: 'https://example.com/episodes/one.mp3',
    ...overrides,
  };
}

export function createPodcastDetail(overrides: Partial<PodcastDetail> = {}): PodcastDetail {
  const episodes = overrides.episodes ?? [createEpisode()];
  return {
    ...createPodcast(),
    ...overrides,
    episodes,
    episodeCount: overrides.episodeCount ?? episodes.length,
  };
}

export function createEpisodeDetail(overrides: Partial<EpisodeDetail> = {}): EpisodeDetail {
  return {
    podcast: createPodcast(),
    episode: createEpisode(),
    ...overrides,
  };
}

interface ApplePodcastEntryOverrides {
  readonly id?: string;
  readonly title?: string;
  readonly author?: string;
  readonly summary?: string;
  readonly imageBaseUrl?: string;
}

export function createApplePodcastEntry(overrides: ApplePodcastEntryOverrides = {}) {
  const {
    id = '1535809341',
    title = 'The Joe Budden Podcast',
    author = 'The Joe Budden Network',
    summary = 'Tune into Joe Budden and his friends.',
    imageBaseUrl = 'https://example.com/podcast-cover',
  } = overrides;
  const image = (size: string) => ({
    label: `${imageBaseUrl}/${size}x${size}bb.png`,
    attributes: { height: size },
  });

  return {
    'im:name': { label: title },
    'im:image': [image('55'), image('60'), image('170')],
    summary: { label: summary },
    id: { attributes: { 'im:id': id } },
    'im:artist': { label: author },
  };
}

export function createAppleTopPodcastsFeed(entries: readonly unknown[]) {
  return { feed: { entry: entries } };
}

interface AppleLookupPodcastOverrides {
  readonly id?: number;
  readonly title?: string;
  readonly author?: string;
  readonly imageUrl?: string;
  readonly trackCount?: number;
}

export function createAppleLookupPodcast(overrides: AppleLookupPodcastOverrides = {}) {
  const {
    id = 1535809341,
    title = 'The Joe Budden Podcast',
    author = 'The Joe Budden Network',
    imageUrl = 'https://example.com/artwork-600.jpg',
    trackCount,
  } = overrides;

  return {
    wrapperType: 'track',
    kind: 'podcast',
    collectionId: id,
    collectionName: title,
    artistName: author,
    artworkUrl600: imageUrl,
    ...(trackCount === undefined ? {} : { trackCount }),
  };
}

interface AppleLookupEpisodeOverrides {
  readonly id?: number;
  readonly title?: string;
  readonly description?: string;
  readonly releaseDate?: string;
  readonly trackTimeMillis?: number | null;
  readonly episodeUrl?: string;
  readonly previewUrl?: string;
}

export function createAppleLookupEpisode(overrides: AppleLookupEpisodeOverrides = {}) {
  const {
    id = 1001,
    title = 'Episode One',
    description = '<p>Episode one description</p>',
    releaseDate = '2026-01-01T10:00:00Z',
    trackTimeMillis = 3_725_000,
    episodeUrl = 'https://example.com/episodes/one.mp3',
    previewUrl,
  } = overrides;

  return {
    wrapperType: 'podcastEpisode',
    trackId: id,
    trackName: title,
    description,
    releaseDate,
    ...(trackTimeMillis === null ? {} : { trackTimeMillis }),
    ...(episodeUrl ? { episodeUrl } : {}),
    ...(previewUrl ? { previewUrl } : {}),
  };
}

export function createApplePodcastLookup(podcast: unknown, episodes: readonly unknown[]) {
  const results = [podcast, ...episodes];
  return { resultCount: results.length, results };
}

export interface MockFetchResponse {
  readonly ok: boolean;
  readonly status: number;
  readonly json: () => Promise<unknown>;
}

export type MockFetch = (url: string, init?: RequestInit) => Promise<MockFetchResponse>;

export const jsonResponse = (body: unknown): MockFetchResponse => ({
  ok: true,
  status: 200,
  json: () => Promise.resolve(body),
});

export function stubFetch(implementation: MockFetch) {
  const fetchMock = vi.fn(implementation);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

export function stubJsonFetch(body: unknown, status = 200) {
  return stubFetch(() =>
    Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) }),
  );
}
