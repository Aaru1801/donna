import { useEffect, useState } from 'react';

// Hash routes (#/apply, #/founder/sam …): GitHub Pages serves one index.html and has no fallback for other paths.

const read = () => location.hash.replace(/^#/, '') || '/';

export function useRoute(): string {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const onChange = () => {
      setRoute(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export const href = (path: string) => `#${path}`;

export function go(path: string) {
  location.hash = path;
}
