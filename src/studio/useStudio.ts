import { useEffect, useState } from 'react';
import type { Studio } from './Studio';

/**
 * The studio (and three.js with it) loads in its own chunk, after the page has
 * painted. `undefined` means still loading; `null` means WebGL is unavailable
 * and pieces fall back to line art.
 */
let studio: Studio | null | undefined;
let loading: Promise<Studio | null> | null = null;

export function loadStudio(): Promise<Studio | null> {
  loading ??= import('./Studio')
    .then((module) => module.Studio.create())
    .catch((error: unknown) => {
      console.warn('[studio] WebGL is unavailable; showing line art instead.', error);
      return null;
    })
    .then((result) => (studio = result));
  return loading;
}

export function useStudio(): Studio | null | undefined {
  const [current, setCurrent] = useState(studio);
  useEffect(() => {
    let alive = true;
    void loadStudio().then((result) => {
      if (alive) setCurrent(result);
    });
    return () => {
      alive = false;
    };
  }, []);
  return current;
}

if (import.meta.hot) {
  // Free the GPU context when this module is replaced during development.
  import.meta.hot.dispose(() => {
    studio?.dispose();
    studio = undefined;
    loading = null;
  });
}
