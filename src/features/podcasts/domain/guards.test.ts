import { describe, expect, it } from 'vitest';
import { isEpisode } from '@/features/podcasts/domain/episode';
import { isPodcast } from '@/features/podcasts/domain/podcast';
import { isPodcastDetail } from '@/features/podcasts/domain/podcastDetail';
import { createEpisode, createPodcast, createPodcastDetail } from '@/test/fixtures/podcasts';

describe('domain guards', () => {
  it('rejects non-record values and incomplete podcasts', () => {
    expect(isPodcast(null)).toBe(false);
    expect(isEpisode('nope')).toBe(false);
    expect(
      isPodcast({ id: '1', title: 'Podcast', author: 'Author', imageUrl: 'https://example.com' }),
    ).toBe(false);
  });

  it('rejects malformed episodes and podcast details', () => {
    expect(
      isEpisode({
        ...createEpisode(),
        durationMs: Number.NaN,
      }),
    ).toBe(false);
    expect(isPodcastDetail({ ...createPodcast(), episodeCount: 1, episodes: [null] })).toBe(false);
    expect(isPodcastDetail({ ...createPodcast(), episodes: [] })).toBe(false);
    expect(isPodcastDetail({ ...createPodcastDetail(), episodeCount: -1 })).toBe(false);
    expect(isPodcastDetail(createPodcastDetail())).toBe(true);
  });
});
