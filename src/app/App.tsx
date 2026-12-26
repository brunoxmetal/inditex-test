import { Link, Outlet, useLoaderData } from 'react-router-dom';
import { NavigationIndicator } from '@/app/components/NavigationIndicator/NavigationIndicator';
import type { rootLoader } from '@/app/rootLoader';
import { PodcastCatalogContext } from '@/features/podcasts/context/PodcastCatalogContext';
import styles from './App.module.css';

export function App() {
  const podcasts = useLoaderData<typeof rootLoader>();

  return (
    <PodcastCatalogContext.Provider value={podcasts}>
      <div className={styles.shell}>
        <header className={styles.header}>
          <div className={styles.headerInner}>
            <Link className={styles.brand} to="/">
              Podcaster
            </Link>
          </div>
        </header>
        <NavigationIndicator />
        <Outlet />
      </div>
    </PodcastCatalogContext.Provider>
  );
}
