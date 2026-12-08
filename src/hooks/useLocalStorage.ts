import { useCallback, useEffect, useState } from 'react';
import { safeWriteStorage } from '../utils/storage';

/**
 * Reusable versioned localStorage hook with validation, error surfacing,
 * and cross-tab sync support.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T | (() => T),
  validator?: (raw: unknown) => T
): [T, (next: T | ((prev: T) => T)) => void, { storageError: string | null }] {
  const resolveInitial = useCallback((): T => {
    const fallback = typeof initialValue === 'function' ? (initialValue as () => T)() : initialValue;
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return fallback;
      }
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw) as unknown;
      return validator ? validator(parsed) : (parsed as T);
    } catch {
      return fallback;
    }
  }, [initialValue, key, validator]);

  const [value, setValue] = useState<T>(resolveInitial);
  const [storageError, setStorageError] = useState<string | null>(null);

  const setStoredValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
        const result = safeWriteStorage(key, resolved);
        setStorageError(result.ok ? null : (result.error ?? 'Failed to save to localStorage'));
        return resolved;
      });
    },
    [key]
  );

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== key || !event.newValue) return;
      try {
        const parsed = JSON.parse(event.newValue) as unknown;
        setValue(validator ? validator(parsed) : (parsed as T));
      } catch {
        // Ignore malformed external writes
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [key, validator]);

  return [value, setStoredValue, { storageError }];
}
