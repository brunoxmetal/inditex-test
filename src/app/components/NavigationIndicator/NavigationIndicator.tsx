import { useNavigationLoading } from '@/app/hooks/useNavigationLoading';
import styles from './NavigationIndicator.module.css';

export function NavigationIndicator() {
  const isLoading = useNavigationLoading();

  if (!isLoading) {
    return null;
  }

  return <div className={styles.indicator} role="status" aria-label="Loading" />;
}
