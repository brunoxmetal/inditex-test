import { describe, expect, it } from 'vitest';
import { sanitizeHtml } from '@/shared/lib/sanitizeHtml';

describe('sanitizeHtml', () => {
  it('keeps safe markup and removes scripts, event handlers and unsafe URLs', () => {
    const result = sanitizeHtml(
      '<p onclick="alert(1)">Hello <strong>world</strong> <a href="javascript:alert(1)">bad</a></p><script>alert(1)</script>',
    );

    expect(result).toContain('<p>Hello <strong>world</strong>');
    expect(result).not.toContain('script');
    expect(result).not.toContain('onclick');
    expect(result).not.toContain('javascript:');
  });

  it('returns an empty string for empty input', () => {
    expect(sanitizeHtml('')).toBe('');
  });
});
