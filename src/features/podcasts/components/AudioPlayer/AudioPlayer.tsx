import type { AudioPlayerProps } from './AudioPlayer.types';
import styles from './AudioPlayer.module.css';

export function AudioPlayer({ src, title }: AudioPlayerProps) {
  if (!src) {
    return null;
  }

  return <audio className={styles.audio} controls src={src} aria-label={`Play ${title}`} />;
}
