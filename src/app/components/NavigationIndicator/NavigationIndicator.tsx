import { useNavigation } from 'react-router-dom';
import styles from './NavigationIndicator.module.css';

export function NavigationIndicator() {
  const navigation = useNavigation();

  if (navigation.state === 'idle') {
    return null;
  }

  return <div className={styles.indicator} role="status" aria-label="Loading" />;
}
