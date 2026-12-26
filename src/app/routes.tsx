import type { RouteObject } from 'react-router-dom';
import { App } from '@/app/App';
import { rootLoader } from '@/app/rootLoader';
import { episodeLoader } from '@/features/podcasts/application/episodeLoader';
import { podcastDetailLoader } from '@/features/podcasts/application/podcastDetailLoader';
import { EpisodePage } from '@/pages/EpisodePage/EpisodePage';
import { HomePage } from '@/pages/HomePage/HomePage';
import { PodcastDetailPage } from '@/pages/PodcastDetailPage/PodcastDetailPage';

export const routes: RouteObject[] = [
  {
    id: 'root',
    element: <App />,
    loader: rootLoader,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'podcast/:podcastId',
        element: <PodcastDetailPage />,
        loader: podcastDetailLoader,
      },
      {
        path: 'podcast/:podcastId/episode/:episodeId',
        element: <EpisodePage />,
        loader: episodeLoader,
      },
    ],
  },
];
