import { useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

export function useLocalStorageState<T>(
  storageKey: string,
  defaultValue: T,
  validator: (value: unknown) => value is T
): [T, Dispatch<SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw === null) return defaultValue;
      const parsed: unknown = JSON.parse(raw);
      return validator(parsed) ? parsed : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      return;
    }
  }, [storageKey, state]);

  useEffect(() => {
    function handleStorageSync(event: StorageEvent): void {
      if (event.key !== storageKey || event.newValue === null) return;
      try {
        const parsed: unknown = JSON.parse(event.newValue);
        if (validator(parsed)) {
          setState(parsed);
        }
      } catch {
        return;
      }
    }

    window.addEventListener("storage", handleStorageSync);
    return () => {
      window.removeEventListener("storage", handleStorageSync);
    };
  }, [storageKey, validator]);

  return [state, setState];
}