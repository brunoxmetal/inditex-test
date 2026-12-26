import { EpisodeList } from '@/features/podcasts/components/EpisodeList/EpisodeList';
import { PodcastSidebar } from '@/features/podcasts/components/PodcastSidebar/PodcastSidebar';
import { usePodcastDetail } from '@/features/podcasts/hooks/usePodcastRouteData';
import { PageLayout } from '@/shared/components/PageLayout/PageLayout';
import styles from './PodcastDetailPage.module.css';

export function PodcastDetailPage() {
  const podcast = usePodcastDetail();

  return (
    <PageLayout label="Podcast detail">
      {podcast ? (
        <>
          <PodcastSidebar podcast={podcast} />
          <section className={styles.episodes} aria-labelledby="episodes-heading">
            <h2 id="episodes-heading" className={styles.episodesHeading}>
              Episodes: {podcast.episodes.length}
            </h2>
            <EpisodeList podcastId={podcast.id} episodes={podcast.episodes} />
          </section>
        </>
      ) : null}
    </PageLayout>
  );
}
