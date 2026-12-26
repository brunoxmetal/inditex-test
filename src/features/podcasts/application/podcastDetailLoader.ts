import type { LoaderFunctionArgs } from 'react-router-dom';
import { podcastRepository } from '@/features/podcasts/application/podcastRepository';
import type { PodcastDetail } from '@/features/podcasts/domain/podcastDetail';
import { loadRouteData } from '@/shared/lib/loadRouteData';

const LOAD_DETAIL_ERROR_MESSAGE = 'Failed to load podcast detail';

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
