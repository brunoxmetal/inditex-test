import { Link, Outlet, useLoaderData } from 'react-router-dom';
import { NavigationIndicator } from '@/app/components/NavigationIndicator/NavigationIndicator';
import { NavigationLoadingProvider } from '@/app/context/NavigationLoadingProvider';
import type { rootLoader } from '@/app/rootLoader';
import { PodcastCatalogProvider } from '@/features/podcasts/context/PodcastCatalogProvider';
import styles from './App.module.css';

export function App() {
  const podcasts = useLoaderData<typeof rootLoader>();

  return (
    <PodcastCatalogProvider podcasts={podcasts}>
      <NavigationLoadingProvider>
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
      </NavigationLoadingProvider>
    </PodcastCatalogProvider>
  );
}
