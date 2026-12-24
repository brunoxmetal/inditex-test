import { PodcastGrid } from '@/features/podcasts/components/PodcastGrid/PodcastGrid';
import { SearchBar } from '@/features/podcasts/components/SearchBar/SearchBar';
import { usePodcastFilter } from '@/features/podcasts/hooks/usePodcastFilter';
import { mockPodcasts } from '@/features/podcasts/mocks/podcasts';
import styles from './HomePage.module.css';

export function HomePage() {
  const { query, setQuery, filteredPodcasts } = usePodcastFilter(mockPodcasts);
  const trimmedQuery = query.trim();
  const hasResults = filteredPodcasts.length > 0;

  return (
    <main className={styles.main} aria-label="Podcasts">
      <SearchBar value={query} onChange={setQuery} resultCount={filteredPodcasts.length} />
      {hasResults ? (
        <PodcastGrid podcasts={filteredPodcasts} />
      ) : (
        <p className={styles.empty} role="status">
          {trimmedQuery ? `No podcasts found for “${trimmedQuery}”.` : 'No podcasts available.'}
        </p>
      )}
    </main>
  );
}
