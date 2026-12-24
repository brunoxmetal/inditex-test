import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { usePodcastFilter } from '@/features/podcasts/hooks/usePodcastFilter';
import { createPodcast } from '@/test/fixtures/podcasts';

const podcasts = [
  createPodcast({ id: '1', title: 'The Joe Budden Podcast', author: 'The Joe Budden Network' }),
  createPodcast({ id: '2', title: 'Song Exploder', author: 'Hrishikesh Hirway' }),
];

describe('usePodcastFilter', () => {
  it('filters podcasts as the query changes', () => {
    const { result } = renderHook(() => usePodcastFilter(podcasts));

    expect(result.current.query).toBe('');
    expect(result.current.filteredPodcasts).toEqual(podcasts);

    act(() => {
      result.current.setQuery('song');
    });

    expect(result.current.query).toBe('song');
    expect(result.current.filteredPodcasts).toEqual([podcasts[1]]);
  });
});
