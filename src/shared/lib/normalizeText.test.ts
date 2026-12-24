import { describe, expect, it } from 'vitest';
import { normalizeText } from '@/shared/lib/normalizeText';

describe('normalizeText', () => {
  it('lowercases text and removes diacritics', () => {
    expect(normalizeText('Música y CORAZÓN')).toBe('musica y corazon');
  });

  it('trims and collapses whitespace', () => {
    expect(normalizeText('  The   Joe   Budden  ')).toBe('the joe budden');
  });

  it('returns an empty string for empty or blank input', () => {
    expect(normalizeText('   ')).toBe('');
  });
});
