import { describe, expect, it } from 'vitest';
import {
  PODCAST_CACHE_KEY,
  getPodcastDetailCacheKey,
  readPodcastCache,
  readPodcastDetailCache,
  writePodcastCache,
  writePodcastDetailCache,
} from '@/features/podcasts/application/podcastCache';
import { CACHE_SCHEMA_VERSION, CACHE_TTL_MS } from '@/features/podcasts/application/ttlCache';
import { createPodcast, createPodcastDetail } from '@/test/fixtures/podcasts';

const NOW = Date.UTC(2026, 0, 1);
const podcasts = [createPodcast()];
const detail = createPodcastDetail({ id: '1535809341' });
const detailCacheKey = getPodcastDetailCacheKey('1535809341');

describe('podcastCache', () => {
  it('writes and reads a fresh entry with version and fetchedAt', () => {
    writePodcastCache(podcasts, NOW);

    const raw = JSON.parse(window.localStorage.getItem(PODCAST_CACHE_KEY) ?? '{}') as {
      schemaVersion?: number;
      fetchedAt?: string;
    };
    expect(raw.schemaVersion).toBe(CACHE_SCHEMA_VERSION);
    expect(raw.fetchedAt).toBe(new Date(NOW).toISOString());
    expect(readPodcastCache(NOW)).toEqual({ value: podcasts, isFresh: true });
  });

  it('treats entries under 24 hours as fresh and exactly 24 hours as stale', () => {
    writePodcastCache(podcasts, NOW);

    expect(readPodcastCache(NOW + CACHE_TTL_MS - 1000)?.isFresh).toBe(true);
    expect(readPodcastCache(NOW + CACHE_TTL_MS)?.isFresh).toBe(false);
  });

  it('discards corrupt JSON, invalid schemas, dates and podcasts', () => {
    const staleEntry = { schemaVersion: 2, fetchedAt: new Date(NOW).toISOString(), data: podcasts };
    window.localStorage.setItem(PODCAST_CACHE_KEY, '{not json');
    expect(readPodcastCache(NOW)).toBeNull();
    expect(window.localStorage.getItem(PODCAST_CACHE_KEY)).toBeNull();

    window.localStorage.setItem(PODCAST_CACHE_KEY, JSON.stringify(staleEntry));
    expect(readPodcastCache(NOW)).toBeNull();

    window.localStorage.setItem(
      PODCAST_CACHE_KEY,
      JSON.stringify({ schemaVersion: 1, fetchedAt: 'nope', data: podcasts }),
    );
    expect(readPodcastCache(NOW)).toBeNull();

    window.localStorage.setItem(
      PODCAST_CACHE_KEY,
      JSON.stringify({ schemaVersion: 1, fetchedAt: new Date(NOW).toISOString(), data: [{}] }),
    );
    expect(readPodcastCache(NOW)).toBeNull();
  });
});

describe('podcastDetailCache', () => {
  it('writes and reads a fresh detail entry with version and fetchedAt', () => {
    writePodcastDetailCache(detail, NOW);

    const raw = JSON.parse(window.localStorage.getItem(detailCacheKey) ?? '{}') as {
      schemaVersion?: number;
      fetchedAt?: string;
    };
    expect(detailCacheKey).toBe('podcaster:v1:podcast:1535809341');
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
    window.localStorage.setItem(detailCacheKey, '{not json');
    expect(readPodcastDetailCache(detail.id, NOW)).toBeNull();
    expect(window.localStorage.getItem(detailCacheKey)).toBeNull();

    const fixedDate = new Date(NOW).toISOString();
    window.localStorage.setItem(
      detailCacheKey,
      JSON.stringify({ schemaVersion: 2, fetchedAt: fixedDate, data: detail }),
    );
    expect(readPodcastDetailCache(detail.id, NOW)).toBeNull();

    window.localStorage.setItem(
      detailCacheKey,
      JSON.stringify({ schemaVersion: 1, fetchedAt: 'nope', data: detail }),
    );
    expect(readPodcastDetailCache(detail.id, NOW)).toBeNull();

    window.localStorage.setItem(
      detailCacheKey,
      JSON.stringify({
        schemaVersion: 1,
        fetchedAt: fixedDate,
        data: { ...detail, episodes: [{ id: '1' }] },
      }),
    );
    expect(readPodcastDetailCache(detail.id, NOW)).toBeNull();

    window.localStorage.setItem(
      detailCacheKey,
      JSON.stringify({
        schemaVersion: 1,
        fetchedAt: fixedDate,
        data: { ...detail, episodeCount: -1 },
      }),
    );
    expect(readPodcastDetailCache(detail.id, NOW)).toBeNull();

    window.localStorage.setItem(
      detailCacheKey,
      JSON.stringify({
        schemaVersion: 1,
        fetchedAt: fixedDate,
        data: createPodcastDetail({ id: '999' }),
      }),
    );
    expect(readPodcastDetailCache(detail.id, NOW)).toBeNull();
    expect(window.localStorage.getItem(detailCacheKey)).toBeNull();
  });
});
