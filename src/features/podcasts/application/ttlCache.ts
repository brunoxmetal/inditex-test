import { isRecord } from '@/shared/lib/isRecord';
import { storage } from '@/shared/lib/storage';

export const CACHE_SCHEMA_VERSION = 1;
export const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

export interface CachedValue<T> {
  readonly value: T;
  readonly isFresh: boolean;
}

function parseEntry<T>(
  raw: string,
  validate: (value: unknown) => value is T,
): { value: T; fetchedAtMs: number } | null {
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw) as unknown;
  } catch {
    return null;
  }

  if (
    !isRecord(parsed) ||
    parsed.schemaVersion !== CACHE_SCHEMA_VERSION ||
    typeof parsed.fetchedAt !== 'string' ||
    !validate(parsed.data)
  ) {
    return null;
  }

  const fetchedAtMs = Date.parse(parsed.fetchedAt);

  return Number.isNaN(fetchedAtMs) ? null : { value: parsed.data, fetchedAtMs };
}

export function readCache<T>(
  key: string,
  validate: (value: unknown) => value is T,
  now = Date.now(),
): CachedValue<T> | null {
  const raw = storage.getItem(key);

  if (!raw) {
    return null;
  }

  const entry = parseEntry(raw, validate);

  if (!entry) {
    storage.removeItem(key);
    return null;
  }

  return { value: entry.value, isFresh: now - entry.fetchedAtMs < CACHE_TTL_MS };
}

export function writeCache(key: string, value: unknown, now = Date.now()): void {
  const entry = {
    schemaVersion: CACHE_SCHEMA_VERSION,
    fetchedAt: new Date(now).toISOString(),
    data: value,
  };

  storage.setItem(key, JSON.stringify(entry));
}
