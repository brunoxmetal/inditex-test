import type { RouteObject } from 'react-router-dom';
import { App } from '@/app/App';
import { HomePage } from '@/pages/HomePage/HomePage';

export const routes: RouteObject[] = [
  {
    element: <App />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
    ],
  },
];
