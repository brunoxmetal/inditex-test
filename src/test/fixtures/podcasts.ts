import { vi } from 'vitest';
import type { Podcast } from '@/features/podcasts/domain/podcast';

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
