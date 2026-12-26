const STORAGE_ERROR_MESSAGE = 'Failed to access localStorage';

function accessStorage<T>(action: (localStorage: Storage) => T): T | undefined {
  try {
    return action(window.localStorage);
  } catch (error) {
    console.error(STORAGE_ERROR_MESSAGE, error);
    return undefined;
  }
}

export const storage = {
  getItem(key: string): string | null {
    return accessStorage((localStorage) => localStorage.getItem(key)) ?? null;
  },
  setItem(key: string, value: string): void {
    accessStorage((localStorage) => {
      localStorage.setItem(key, value);
    });
  },
  removeItem(key: string): void {
    accessStorage((localStorage) => {
      localStorage.removeItem(key);
    });
  },
};
