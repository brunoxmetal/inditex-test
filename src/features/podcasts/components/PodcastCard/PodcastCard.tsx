import { Link } from 'react-router-dom';
import { podcastDetailPath } from '@/shared/lib/routes';
import type { PodcastCardProps } from './PodcastCard.types';
import styles from './PodcastCard.module.css';

export function PodcastCard({ podcast }: PodcastCardProps) {
  return (
    <article className={styles.card}>
      <Link className={styles.link} to={podcastDetailPath(podcast.id)}>
        <img
          className={styles.image}
          src={podcast.imageUrl}
          alt={`${podcast.title} cover`}
          loading="lazy"
          decoding="async"
        />
        <h2 className={styles.title}>{podcast.title}</h2>
        <p className={styles.author}>Author: {podcast.author}</p>
      </Link>
    </article>
  );
}
