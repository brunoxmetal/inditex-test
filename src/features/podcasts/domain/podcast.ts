import { isRecord } from '@/shared/lib/isRecord';

export interface Podcast {
  readonly id: string;
  readonly title: string;
  readonly author: string;
  readonly imageUrl: string;
  readonly summary: string;
}

export function isPodcast(value: unknown): value is Podcast {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.author === 'string' &&
    typeof value.imageUrl === 'string' &&
    typeof value.summary === 'string'
  );
}
