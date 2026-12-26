import { Link } from 'react-router-dom';
import type { PodcastSidebarProps } from './PodcastSidebar.types';
import styles from './PodcastSidebar.module.css';

export function PodcastSidebar({ podcast, headingLevel = 'h1' }: PodcastSidebarProps) {
  const podcastHref = `/podcast/${podcast.id}`;
  const Heading = headingLevel;

  return (
    <aside className={styles.sidebar} aria-label="Podcast information">
      <Link className={styles.imageLink} to={podcastHref}>
        <img className={styles.image} src={podcast.imageUrl} alt={`${podcast.title} cover`} />
      </Link>
      <Heading className={styles.title}>
        <Link className={styles.titleLink} to={podcastHref}>
          {podcast.title}
        </Link>
      </Heading>
      <Link className={styles.author} to={podcastHref}>
        {podcast.author}
      </Link>
      {podcast.summary ? (
        <p className={styles.description}>
          <span className={styles.descriptionLabel}>Description:</span> {podcast.summary}
        </p>
      ) : null}
    </aside>
  );
}
