import { EpisodeList } from '@/features/podcasts/components/EpisodeList/EpisodeList';
import { PodcastSidebar } from '@/features/podcasts/components/PodcastSidebar/PodcastSidebar';
import { usePodcastDetail } from '@/features/podcasts/hooks/usePodcastDetail';
import styles from './PodcastDetailPage.module.css';

export function PodcastDetailPage() {
  const podcast = usePodcastDetail();

  if (!podcast) {
    return <main className={styles.main} aria-label="Podcast detail" />;
  }

  return (
    <main className={styles.main} aria-label="Podcast detail">
      <PodcastSidebar podcast={podcast} />
      <section className={styles.episodes} aria-labelledby="episodes-heading">
        <h2 id="episodes-heading" className={styles.episodesHeading}>
          Episodes: {podcast.episodes.length}
        </h2>
        <EpisodeList podcastId={podcast.id} episodes={podcast.episodes} />
      </section>
    </main>
  );
}
