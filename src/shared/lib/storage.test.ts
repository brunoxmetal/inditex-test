import { describe, expect, it, vi } from 'vitest';
import { storage } from '@/shared/lib/storage';

describe('storage', () => {
  it('reads, writes and removes values safely', () => {
    storage.setItem('key', 'value');
    expect(storage.getItem('key')).toBe('value');
    storage.removeItem('key');
    expect(storage.getItem('key')).toBeNull();
    expect(storage.getItem('missing')).toBeNull();
  });

  it('degrades gracefully when localStorage throws', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const throwBlocked = () => {
      throw new Error('blocked');
    };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(throwBlocked);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(throwBlocked);
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(throwBlocked);

    expect(storage.getItem('key')).toBeNull();
    expect(() => {
      storage.setItem('key', 'value');
    }).not.toThrow();
    expect(() => {
      storage.removeItem('key');
    }).not.toThrow();
    expect(errorSpy).toHaveBeenCalledTimes(3);
  });
});
