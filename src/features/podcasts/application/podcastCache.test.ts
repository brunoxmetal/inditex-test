import { describe, expect, it } from 'vitest';
import {
  PODCAST_CACHE_KEY,
  PODCAST_CACHE_SCHEMA_VERSION,
  PODCAST_CACHE_TTL_MS,
  readPodcastCache,
  writePodcastCache,
} from '@/features/podcasts/application/podcastCache';
import { createPodcast } from '@/test/fixtures/podcasts';

const NOW = Date.UTC(2026, 0, 1);
const podcasts = [createPodcast()];

describe('podcastCache', () => {
  it('writes and reads a fresh entry with version and fetchedAt', () => {
    writePodcastCache(podcasts, NOW);

    const raw = JSON.parse(window.localStorage.getItem(PODCAST_CACHE_KEY) ?? '{}') as {
      schemaVersion?: number;
      fetchedAt?: string;
    };
    expect(raw.schemaVersion).toBe(PODCAST_CACHE_SCHEMA_VERSION);
    expect(raw.fetchedAt).toBe(new Date(NOW).toISOString());
    expect(readPodcastCache(NOW)).toEqual({ podcasts, isFresh: true });
  });

  it('treats entries under 24 hours as fresh and exactly 24 hours as stale', () => {
    writePodcastCache(podcasts, NOW);

    expect(readPodcastCache(NOW + PODCAST_CACHE_TTL_MS - 1000)?.isFresh).toBe(true);
    expect(readPodcastCache(NOW + PODCAST_CACHE_TTL_MS)?.isFresh).toBe(false);
  });

  it('discards corrupt JSON, invalid schemas, dates and podcasts', () => {
    const staleEntry = { schemaVersion: 2, fetchedAt: new Date(NOW).toISOString(), podcasts };
    window.localStorage.setItem(PODCAST_CACHE_KEY, '{not json');
    expect(readPodcastCache(NOW)).toBeNull();
    expect(window.localStorage.getItem(PODCAST_CACHE_KEY)).toBeNull();

    window.localStorage.setItem(PODCAST_CACHE_KEY, JSON.stringify(staleEntry));
    expect(readPodcastCache(NOW)).toBeNull();

    window.localStorage.setItem(
      PODCAST_CACHE_KEY,
      JSON.stringify({ schemaVersion: 1, fetchedAt: 'nope', podcasts }),
    );
    expect(readPodcastCache(NOW)).toBeNull();

    window.localStorage.setItem(
      PODCAST_CACHE_KEY,
      JSON.stringify({ schemaVersion: 1, fetchedAt: new Date(NOW).toISOString(), podcasts: [{}] }),
    );
    expect(readPodcastCache(NOW)).toBeNull();
  });
});
