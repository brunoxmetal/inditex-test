import type { LoaderFunctionArgs } from 'react-router-dom';
import { podcastRepository } from '@/features/podcasts/application/podcastRepository';
import type { Podcast } from '@/features/podcasts/domain/podcast';

const LOAD_CATALOG_ERROR_MESSAGE = 'Failed to load podcast catalog';

export async function rootLoader({ request }: LoaderFunctionArgs): Promise<readonly Podcast[]> {
  try {
    return await podcastRepository.getTopPodcasts({ signal: request.signal });
  } catch (error) {
    if (!request.signal.aborted) {
      console.error(LOAD_CATALOG_ERROR_MESSAGE, error);
    }

    return [];
  }
}
