import { Link } from 'react-router-dom';
import { podcastDetailPath } from '@/shared/lib/routes';
import type { PodcastSidebarProps } from './PodcastSidebar.types';
import styles from './PodcastSidebar.module.css';

export function PodcastSidebar({ podcast, headingLevel = 'h1' }: PodcastSidebarProps) {
  const podcastHref = podcastDetailPath(podcast.id);
  const Heading = headingLevel;

  return (
    <aside className={styles.sidebar} aria-label="Podcast information">
      <div className={styles.cover}>
        <Link className={styles.imageLink} to={podcastHref}>
          <img className={styles.image} src={podcast.imageUrl} alt={`${podcast.title} cover`} />
        </Link>
      </div>
      <div className={styles.info}>
        <Heading className={styles.title}>
          <Link className={styles.titleLink} to={podcastHref}>
            {podcast.title}
          </Link>
        </Heading>
        <p className={styles.author}>
          by{' '}
          <Link className={styles.authorLink} to={podcastHref}>
            {podcast.author}
          </Link>
        </p>
      </div>
      {podcast.summary ? (
        <div className={styles.description}>
          <p className={styles.descriptionLabel}>Description:</p>
          <p className={styles.descriptionText}>{podcast.summary}</p>
        </div>
      ) : null}
    </aside>
  );
}
