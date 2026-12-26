import type { RouteObject } from 'react-router-dom';
import { App } from '@/app/App';
import { rootLoader } from '@/app/rootLoader';
import { podcastDetailLoader } from '@/features/podcasts/application/podcastDetailLoader';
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
    ],
  },
];
