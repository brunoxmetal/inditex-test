import { describe, expect, it } from 'vitest';
import { filterPodcasts } from '@/features/podcasts/domain/filterPodcasts';
import { createPodcast } from '@/test/fixtures/podcasts';

const podcasts = [
  createPodcast({ id: '1', title: 'The Joe Budden Podcast', author: 'The Joe Budden Network' }),
  createPodcast({ id: '2', title: 'Song Exploder', author: 'Hrishikesh Hirway' }),
  createPodcast({ id: '3', title: 'Música y Corazón', author: 'Ana López' }),
];

describe('filterPodcasts', () => {
  it('returns all podcasts when the query is empty', () => {
    expect(filterPodcasts(podcasts, '   ')).toEqual(podcasts);
  });

  it('matches titles ignoring case and diacritics', () => {
    expect(filterPodcasts(podcasts, 'MUSICA')).toEqual([podcasts[2]]);
  });

  it('matches authors ignoring case and whitespace', () => {
    expect(filterPodcasts(podcasts, '  hrishikesh   HIRWAY ')).toEqual([podcasts[1]]);
  });

  it('returns an empty list when nothing matches', () => {
    expect(filterPodcasts(podcasts, 'unknown')).toEqual([]);
  });
});
