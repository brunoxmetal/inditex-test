import type { Podcast } from '@/features/podcasts/domain/podcast';

export function createPodcast(overrides: Partial<Podcast> = {}): Podcast {
  return {
    id: '1',
    title: 'Podcast One',
    author: 'Author One',
    imageUrl: 'https://example.com/podcast-one.jpg',
    summary: 'Summary one',
    ...overrides,
  };
}
