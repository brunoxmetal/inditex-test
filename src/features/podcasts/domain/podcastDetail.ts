import { isEpisode } from '@/features/podcasts/domain/episode';
import type { Episode } from '@/features/podcasts/domain/episode';
import { isPodcast } from '@/features/podcasts/domain/podcast';
import type { Podcast } from '@/features/podcasts/domain/podcast';

export interface PodcastDetail extends Podcast {
  readonly episodeCount: number;
  readonly episodes: readonly Episode[];
}

export function isPodcastDetail(value: unknown): value is PodcastDetail {
  return (
    isPodcast(value) &&
    'episodeCount' in value &&
    typeof value.episodeCount === 'number' &&
    Number.isInteger(value.episodeCount) &&
    value.episodeCount >= 0 &&
    'episodes' in value &&
    Array.isArray(value.episodes) &&
    value.episodes.every((episode: unknown) => isEpisode(episode))
  );
}
