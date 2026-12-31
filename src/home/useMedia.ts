import { useLayoutEffect, useState } from 'react';

/** A media query as state. Always false on the server and in the first browser render, so the two match. */
export function useMedia(query: string) {
  const [on, setOn] = useState(false);
  useLayoutEffect(() => {
    const media = matchMedia(query);
    const sync = () => setOn(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, [query]);
  return on;
}
