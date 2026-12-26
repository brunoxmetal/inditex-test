import { describe, expect, it } from 'vitest';
import {
  getPodcastDetailCacheKey,
  readPodcastDetailCache,
  writePodcastDetailCache,
} from '@/features/podcasts/application/podcastDetailCache';
import { CACHE_SCHEMA_VERSION, CACHE_TTL_MS } from '@/features/podcasts/application/ttlCache';
import { createPodcastDetail } from '@/test/fixtures/podcasts';

const NOW = Date.UTC(2026, 0, 1);
const detail = createPodcastDetail({ id: '1535809341' });
const cacheKey = getPodcastDetailCacheKey('1535809341');

describe('podcastDetailCache', () => {
  it('writes and reads a fresh detail entry with version and fetchedAt', () => {
    writePodcastDetailCache(detail, NOW);

    const raw = JSON.parse(window.localStorage.getItem(cacheKey) ?? '{}') as {
      schemaVersion?: number;
      fetchedAt?: string;
    };
    expect(cacheKey).toBe('podcaster:v1:podcast:1535809341');
    expect(raw.schemaVersion).toBe(CACHE_SCHEMA_VERSION);
    expect(raw.fetchedAt).toBe(new Date(NOW).toISOString());
    expect(readPodcastDetailCache(detail.id, NOW)).toEqual({ value: detail, isFresh: true });
  });

  it('treats entries under 24 hours as fresh and exactly 24 hours as stale', () => {
    writePodcastDetailCache(detail, NOW);

    expect(readPodcastDetailCache(detail.id, NOW + CACHE_TTL_MS - 1000)?.isFresh).toBe(true);
    expect(readPodcastDetailCache(detail.id, NOW + CACHE_TTL_MS)?.isFresh).toBe(false);
  });

  it('isolates cached details by podcast id', () => {
    const otherDetail = createPodcastDetail({ id: '788236947', title: 'Song Exploder' });

    writePodcastDetailCache(detail, NOW);
    writePodcastDetailCache(otherDetail, NOW);

    expect(readPodcastDetailCache(detail.id, NOW)?.value.title).toBe('Podcast One');
    expect(readPodcastDetailCache(otherDetail.id, NOW)?.value.title).toBe('Song Exploder');
  });

  it('discards corrupt JSON, invalid schemas, dates, details and mismatched ids', () => {
    window.localStorage.setItem(cacheKey, '{not json');
    expect(readPodcastDetailCache(detail.id, NOW)).toBeNull();
    expect(window.localStorage.getItem(cacheKey)).toBeNull();

    const fixedDate = new Date(NOW).toISOString();
    window.localStorage.setItem(
      cacheKey,
      JSON.stringify({ schemaVersion: 2, fetchedAt: fixedDate, data: detail }),
    );
    expect(readPodcastDetailCache(detail.id, NOW)).toBeNull();

    window.localStorage.setItem(
      cacheKey,
      JSON.stringify({ schemaVersion: 1, fetchedAt: 'nope', data: detail }),
    );
    expect(readPodcastDetailCache(detail.id, NOW)).toBeNull();

    window.localStorage.setItem(
      cacheKey,
      JSON.stringify({
        schemaVersion: 1,
        fetchedAt: fixedDate,
        data: { ...detail, episodes: [{ id: '1' }] },
      }),
    );
    expect(readPodcastDetailCache(detail.id, NOW)).toBeNull();

    window.localStorage.setItem(
      cacheKey,
      JSON.stringify({
        schemaVersion: 1,
        fetchedAt: fixedDate,
        data: createPodcastDetail({ id: '999' }),
      }),
    );
    expect(readPodcastDetailCache(detail.id, NOW)).toBeNull();
    expect(window.localStorage.getItem(cacheKey)).toBeNull();
  });
});
