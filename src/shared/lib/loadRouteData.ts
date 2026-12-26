export async function loadRouteData<T>(
  request: Request,
  errorMessage: string,
  load: () => Promise<T>,
  fallback: T,
): Promise<T> {
  try {
    return await load();
  } catch (error) {
    if (!request.signal.aborted) {
      console.error(errorMessage, error);
    }

    return fallback;
  }
}
