import { describe, expect, it, vi } from 'vitest';
import { fetchJson } from '@/shared/lib/httpClient';
import { jsonResponse, stubFetch, stubJsonFetch } from '@/test/fixtures/podcasts';

describe('fetchJson', () => {
  it('requests the URL and returns parsed JSON with an abort signal', async () => {
    const fetchMock = stubJsonFetch({ ok: true });

    await expect(fetchJson('https://example.com/feed')).resolves.toEqual({ ok: true });

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe('https://example.com/feed');
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it('uses the fallback URL when the direct request fails', async () => {
    const fetchMock = stubFetch((url) =>
      url === 'https://direct.example/feed'
        ? Promise.reject(new Error('direct blocked'))
        : Promise.resolve(jsonResponse({ from: 'fallback' })),
    );

    await expect(
      fetchJson('https://direct.example/feed', { fallbackUrl: 'https://fallback.example/feed' }),
    ).resolves.toEqual({ from: 'fallback' });
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      'https://fallback.example/feed',
      expect.anything(),
    );
  });

  it('throws on network errors without fallback and on non-success status', async () => {
    const networkError = new Error('network down');
    stubFetch(() => Promise.reject(networkError));
    await expect(fetchJson('https://example.com/feed')).rejects.toBe(networkError);

    stubJsonFetch({}, 503);
    await expect(fetchJson('https://example.com/feed')).rejects.toThrow('503');
  });

  it('does not fall back when the external signal is already aborted', async () => {
    const controller = new AbortController();
    controller.abort();
    const fetchMock = stubFetch((_url, init) =>
      init?.signal?.aborted
        ? Promise.reject(new DOMException('Aborted', 'AbortError'))
        : Promise.resolve(jsonResponse({})),
    );

    await expect(
      fetchJson('https://direct.example/feed', {
        signal: controller.signal,
        fallbackUrl: 'https://fallback.example/feed',
      }),
    ).rejects.toThrow('Aborted');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('aborts an in-flight request when the external signal aborts', async () => {
    const controller = new AbortController();
    const fetchMock = stubFetch(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'));
          });
        }),
    );

    const request = fetchJson('https://direct.example/feed', {
      signal: controller.signal,
      fallbackUrl: 'https://fallback.example/feed',
    });
    controller.abort();

    await expect(request).rejects.toThrow('Aborted');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('aborts the request when the timeout expires', async () => {
    vi.useFakeTimers();

    try {
      const fetchMock = stubFetch(
        (_url, init) =>
          new Promise((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () => {
              reject(new Error('request aborted'));
            });
          }),
      );
      const expectation = expect(
        fetchJson('https://example.com/feed', { timeoutMs: 50 }),
      ).rejects.toThrow('request aborted');

      await vi.advanceTimersByTimeAsync(50);
      await expectation;
      expect(fetchMock).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });
});
