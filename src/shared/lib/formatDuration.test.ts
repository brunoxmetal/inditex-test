import { describe, expect, it } from 'vitest';
import { formatDuration } from '@/shared/lib/formatDuration';

describe('formatDuration', () => {
  it('formats durations as mm:ss or h:mm:ss', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(59_000)).toBe('0:59');
    expect(formatDuration(60_000)).toBe('1:00');
    expect(formatDuration(3_725_000)).toBe('1:02:05');
  });

  it('returns an empty string for missing or invalid durations', () => {
    expect(formatDuration(null)).toBe('');
    expect(formatDuration(-1)).toBe('');
    expect(formatDuration(Number.NaN)).toBe('');
  });
});
