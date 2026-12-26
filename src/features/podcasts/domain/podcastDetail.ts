import { isEpisode } from '@/features/podcasts/domain/episode';
import type { Episode } from '@/features/podcasts/domain/episode';
import { isPodcast } from '@/features/podcasts/domain/podcast';
import type { Podcast } from '@/features/podcasts/domain/podcast';

export interface PodcastDetail extends Podcast {
  readonly episodes: readonly Episode[];
}

export function isPodcastDetail(value: unknown): value is PodcastDetail {
  return (
    isPodcast(value) &&
    'episodes' in value &&
    Array.isArray(value.episodes) &&
    value.episodes.every((episode: unknown) => isEpisode(episode))
  );
}
