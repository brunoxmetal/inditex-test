import { PodcastGrid } from '@/features/podcasts/components/PodcastGrid/PodcastGrid';
import { mockPodcasts } from '@/features/podcasts/mocks/podcasts';
import styles from './HomePage.module.css';

export function HomePage() {
  return (
    <main className={styles.main} aria-label="Podcasts">
      <PodcastGrid podcasts={mockPodcasts} />
    </main>
  );
}
