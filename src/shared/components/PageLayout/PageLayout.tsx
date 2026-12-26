import type { PageLayoutProps } from './PageLayout.types';
import styles from './PageLayout.module.css';

export function PageLayout({ label, children }: PageLayoutProps) {
  return (
    <main className={styles.page} aria-label={label}>
      {children}
    </main>
  );
}
