import { AudioPlayer } from '@/features/podcasts/components/AudioPlayer/AudioPlayer';
import { HtmlDescription } from '@/features/podcasts/components/HtmlDescription/HtmlDescription';
import { PodcastSidebar } from '@/features/podcasts/components/PodcastSidebar/PodcastSidebar';
import { useEpisode } from '@/features/podcasts/hooks/usePodcastRouteData';
import { PageLayout } from '@/shared/components/PageLayout/PageLayout';
import styles from './EpisodePage.module.css';

export function EpisodePage() {
  const data = useEpisode();

  return (
    <PageLayout label="Episode detail">
      {data ? (
        <>
          <PodcastSidebar podcast={data.podcast} headingLevel="h2" />
          <article className={styles.card} aria-labelledby="episode-title">
            <h1 id="episode-title" className={styles.title}>
              {data.episode.title}
            </h1>
            <HtmlDescription html={data.episode.description} />
            <AudioPlayer src={data.episode.audioUrl} title={data.episode.title} />
          </article>
        </>
      ) : null}
    </PageLayout>
  );
}
