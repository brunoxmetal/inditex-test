import { describe, expect, it, vi } from 'vitest';
import { loadRouteData } from '@/shared/lib/loadRouteData';

describe('loadRouteData', () => {
  it('returns the loaded data', async () => {
    const request = new Request('http://localhost/');

    await expect(
      loadRouteData(request, 'load failed', () => Promise.resolve('ok'), 'fallback'),
    ).resolves.toBe('ok');
  });

  it('logs errors and returns the fallback', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const request = new Request('http://localhost/');
    const error = new Error('network down');

    await expect(
      loadRouteData(request, 'load failed', () => Promise.reject(error), 'fallback'),
    ).resolves.toBe('fallback');
    expect(errorSpy).toHaveBeenCalledWith('load failed', error);
  });

  it('does not log when the request was aborted', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const controller = new AbortController();
    controller.abort();
    const request = new Request('http://localhost/', { signal: controller.signal });

    await expect(
      loadRouteData(request, 'load failed', () => Promise.reject(new Error('aborted')), null),
    ).resolves.toBeNull();
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
