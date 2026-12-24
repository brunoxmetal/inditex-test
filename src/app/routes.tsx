import type { RouteObject } from 'react-router-dom';
import { App } from '@/app/App';
import { rootLoader } from '@/app/rootLoader';
import { HomePage } from '@/pages/HomePage/HomePage';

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
    ],
  },
];
