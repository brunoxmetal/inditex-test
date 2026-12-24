import type { ChangeEvent } from 'react';
import type { SearchBarProps } from './SearchBar.types';
import styles from './SearchBar.module.css';

export function SearchBar({ value, onChange, resultCount }: SearchBarProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value);
  };

  const countLabel = resultCount === 1 ? '1 podcast' : `${String(resultCount)} podcasts`;

  return (
    <div className={styles.searchBar} role="search">
      <p className={styles.count} aria-live="polite" aria-atomic="true">
        <span aria-hidden="true">{resultCount}</span>
        <span className={styles.srOnly}>{countLabel}</span>
      </p>
      <input
        className={styles.input}
        type="search"
        value={value}
        onChange={handleChange}
        placeholder="Filter podcasts..."
        aria-label="Filter podcasts"
      />
    </div>
  );
}
