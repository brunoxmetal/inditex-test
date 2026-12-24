const DEFAULT_TIMEOUT_MS = 10_000;

interface RequestOptions {
  readonly signal?: AbortSignal;
  readonly timeoutMs?: number;
}

export interface FetchJsonOptions extends RequestOptions {
  readonly fallbackUrl?: string;
}

interface RequestSignal {
  readonly signal: AbortSignal;
  readonly dispose: () => void;
}

function createRequestSignal(
  externalSignal: AbortSignal | undefined,
  timeoutMs: number,
): RequestSignal {
  const controller = new AbortController();
  const abortFromExternal = () => {
    controller.abort();
  };

  if (externalSignal?.aborted) {
    controller.abort();
  } else {
    externalSignal?.addEventListener('abort', abortFromExternal, { once: true });
  }

  const timeoutId = setTimeout(() => {
    controller.abort(new Error(`Request timed out after ${String(timeoutMs)} ms`));
  }, timeoutMs);

  return {
    signal: controller.signal,
    dispose: () => {
      clearTimeout(timeoutId);
      externalSignal?.removeEventListener('abort', abortFromExternal);
    },
  };
}

async function requestJson(url: string, options: RequestOptions): Promise<unknown> {
  const { signal, dispose } = createRequestSignal(
    options.signal,
    options.timeoutMs ?? DEFAULT_TIMEOUT_MS,
  );

  try {
    const response = await fetch(url, { signal });

    if (!response.ok) {
      throw new Error(`Request failed with status ${String(response.status)} for ${url}`);
    }

    const payload: unknown = await response.json();
    return payload;
  } finally {
    dispose();
  }
}

export async function fetchJson(url: string, options: FetchJsonOptions = {}): Promise<unknown> {
  try {
    return await requestJson(url, options);
  } catch (error) {
    if (!options.fallbackUrl || options.signal?.aborted === true) {
      throw error;
    }

    return requestJson(options.fallbackUrl, options);
  }
}
