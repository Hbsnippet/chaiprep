import { useSyncExternalStore } from 'react';
import type { SqlType } from '@/lib/types';
import { SQL_TYPE_NAMES } from '@/content/topics';

/* Small settings that live in the browser, as React hooks. The second value of each is what the server renders. */

export function useMedia(query: string, onServer = false) {
  return useSyncExternalStore(
    (f) => {
      const m = matchMedia(query);
      m.addEventListener('change', f);
      return () => m.removeEventListener('change', f);
    },
    () => matchMedia(query).matches,
    () => onServer,
  );
}

function setting<T extends string>(key: string, valid: (v: string) => v is T, fallback: T) {
  let value: T | null = null;
  const listeners = new Set<() => void>();
  const get = () => {
    if (value === null) {
      let saved = '';
      try {
        saved = localStorage.getItem(key) || '';
      } catch {}
      value = valid(saved) ? saved : fallback;
    }
    return value;
  };
  return {
    get,
    set(v: T) {
      value = v;
      try {
        localStorage.setItem(key, v);
      } catch {}
      listeners.forEach((f) => f());
    },
    use: () =>
      useSyncExternalStore(
        (f) => {
          listeners.add(f);
          return () => void listeners.delete(f);
        },
        get,
        () => fallback,
      ),
  };
}

/** The type of SQL that lessons show first. */
export const sqlType = setting<SqlType>('sqlprep:sql', (v): v is SqlType => v in SQL_TYPE_NAMES, 'sqlite');

/** Light, dark, or auto to follow the device. The script in app/layout.tsx applies it before the first paint. */
export type Theme = 'auto' | 'light' | 'dark';
export const theme = setting<Theme>('sqlprep:theme', (v): v is Theme => v === 'light' || v === 'dark', 'auto');
