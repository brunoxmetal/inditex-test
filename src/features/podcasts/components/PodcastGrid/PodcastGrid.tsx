import { PodcastCard } from '@/features/podcasts/components/PodcastCard/PodcastCard';
import type { PodcastGridProps } from './PodcastGrid.types';
import styles from './PodcastGrid.module.css';

export function PodcastGrid({ podcasts }: PodcastGridProps) {
  return (
    <ul className={styles.grid} aria-label="Podcast list">
      {podcasts.map((podcast) => (
        <li key={podcast.id} className={styles.item}>
          <PodcastCard podcast={podcast} />
        </li>
      ))}
    </ul>
  );
}
