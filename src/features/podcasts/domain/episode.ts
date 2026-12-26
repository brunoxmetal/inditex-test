import { isRecord } from '@/shared/lib/isRecord';

export interface Episode {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly publishedAt: string;
  readonly durationMs: number | null;
  readonly audioUrl: string;
}

export function isEpisode(value: unknown): value is Episode {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.description === 'string' &&
    typeof value.publishedAt === 'string' &&
    (value.durationMs === null ||
      (typeof value.durationMs === 'number' && Number.isFinite(value.durationMs))) &&
    typeof value.audioUrl === 'string'
  );
}
