import { describe, expect, it } from 'vitest';
import { formatDate } from '@/shared/lib/formatDate';

describe('formatDate', () => {
  it('formats ISO dates as D/M/YYYY in UTC', () => {
    expect(formatDate('2026-01-05T23:30:00Z')).toBe('5/1/2026');
    expect(formatDate('2026-12-31T00:00:00Z')).toBe('31/12/2026');
  });

  it('returns an empty string for missing or invalid dates', () => {
    expect(formatDate('')).toBe('');
    expect(formatDate('not-a-date')).toBe('');
  });
});
