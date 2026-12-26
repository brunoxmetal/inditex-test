import type { LoaderFunctionArgs } from 'react-router-dom';
import { podcastRepository } from '@/features/podcasts/application/podcastRepository';
import type { Podcast } from '@/features/podcasts/domain/podcast';
import { loadRouteData } from '@/shared/lib/loadRouteData';

const LOAD_CATALOG_ERROR_MESSAGE = 'Failed to load podcast catalog';

export function rootLoader({ request }: LoaderFunctionArgs): Promise<readonly Podcast[]> {
  return loadRouteData(
    request,
    LOAD_CATALOG_ERROR_MESSAGE,
    () => podcastRepository.getTopPodcasts({ signal: request.signal }),
    [],
  );
}
