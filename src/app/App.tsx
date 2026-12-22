import { Link, Route, Routes } from 'react-router-dom';
import styles from './App.module.css';

function HomeRoute() {
  return <main className={styles.main} aria-label="Podcasts" />;
}

export function App() {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link className={styles.brand} to="/">
            Podcaster
          </Link>
        </div>
      </header>
      <Routes>
        <Route path="/" element={<HomeRoute />} />
      </Routes>
    </div>
  );
}
