import { Link } from 'react-router-dom';
import { formatDate } from '@/shared/lib/formatDate';
import { formatDuration } from '@/shared/lib/formatDuration';
import type { EpisodeListProps } from './EpisodeList.types';
import styles from './EpisodeList.module.css';

export function EpisodeList({ podcastId, episodes }: EpisodeListProps) {
  return (
    <div className={styles.wrapper}>
      <table className={styles.table} aria-label="Episodes">
        <thead>
          <tr>
            <th scope="col">Title</th>
            <th scope="col">Date</th>
            <th scope="col">Duration</th>
          </tr>
        </thead>
        <tbody>
          {episodes.map((episode) => (
            <tr key={episode.id}>
              <th scope="row" className={styles.titleCell}>
                <Link
                  className={styles.titleLink}
                  to={`/podcast/${podcastId}/episode/${episode.id}`}
                >
                  {episode.title}
                </Link>
              </th>
              <td className={styles.dateCell}>{formatDate(episode.publishedAt)}</td>
              <td className={styles.durationCell}>{formatDuration(episode.durationMs)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
