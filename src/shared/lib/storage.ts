const STORAGE_ERROR_MESSAGE = 'Failed to access localStorage';

function getLocalStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch (error) {
    console.error(STORAGE_ERROR_MESSAGE, error);
    return null;
  }
}

export const storage = {
  getItem(key: string): string | null {
    try {
      return getLocalStorage()?.getItem(key) ?? null;
    } catch (error) {
      console.error(STORAGE_ERROR_MESSAGE, error);
      return null;
    }
  },
  setItem(key: string, value: string): void {
    try {
      getLocalStorage()?.setItem(key, value);
    } catch (error) {
      console.error(STORAGE_ERROR_MESSAGE, error);
    }
  },
  removeItem(key: string): void {
    try {
      getLocalStorage()?.removeItem(key);
    } catch (error) {
      console.error(STORAGE_ERROR_MESSAGE, error);
    }
  },
};
