import { Link, Route, Routes } from 'react-router-dom';
import { HomePage } from '@/pages/HomePage/HomePage';
import styles from './App.module.css';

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
        <Route path="/" element={<HomePage />} />
      </Routes>
    </div>
  );
}
