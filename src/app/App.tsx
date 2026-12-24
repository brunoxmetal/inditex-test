import { Link, Outlet } from 'react-router-dom';
import { NavigationIndicator } from '@/app/components/NavigationIndicator/NavigationIndicator';
import { NavigationLoadingProvider } from '@/app/context/NavigationLoadingProvider';
import styles from './App.module.css';

export function App() {
  return (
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
  );
}
