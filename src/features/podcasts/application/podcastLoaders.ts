import type { LoaderFunctionArgs } from 'react-router-dom';
import { podcastRepository } from '@/features/podcasts/application/podcastRepository';
import type { EpisodeDetail } from '@/features/podcasts/domain/episodeDetail';
import type { PodcastDetail } from '@/features/podcasts/domain/podcastDetail';
import { loadRouteData } from '@/shared/lib/loadRouteData';

const LOAD_DETAIL_ERROR_MESSAGE = 'Failed to load podcast detail';
const LOAD_EPISODE_ERROR_MESSAGE = 'Failed to load podcast episode';

export function podcastDetailLoader({
  params,
  request,
}: LoaderFunctionArgs): Promise<PodcastDetail | null> {
  const podcastId = params.podcastId;

  if (!podcastId) {
    return Promise.resolve(null);
  }

  return loadRouteData(
    request,
    LOAD_DETAIL_ERROR_MESSAGE,
    () => podcastRepository.getPodcastDetail(podcastId, { signal: request.signal }),
    null,
  );
}

export function episodeLoader({
  params,
  request,
}: LoaderFunctionArgs): Promise<EpisodeDetail | null> {
  const { podcastId, episodeId } = params;

  if (!podcastId || !episodeId) {
    return Promise.resolve(null);
  }

  return loadRouteData(
    request,
    LOAD_EPISODE_ERROR_MESSAGE,
    () => podcastRepository.getEpisode(podcastId, episodeId, { signal: request.signal }),
    null,
  );
}
