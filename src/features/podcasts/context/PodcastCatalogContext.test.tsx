import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { usePodcasts } from '@/features/podcasts/context/PodcastCatalogContext';

describe('usePodcasts', () => {
  it('throws when used outside a PodcastCatalogProvider', () => {
    expect(() => renderHook(() => usePodcasts())).toThrow(
      'usePodcasts must be used within a PodcastCatalogContext provider',
    );
  });
});
