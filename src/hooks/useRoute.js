import { useEffect, useState } from 'react';

export const ROUTES = ['about', 'work', 'gallery', 'contact'];

function readPath() {
  return window.location.pathname
    .replace(/^\/+/, '')
    .replace(/\/+$/, '')
    .replace(/\.html$/i, '')
    .toLowerCase();
}

function readHash() {
  return window.location.hash
    .replace(/^#\/?/, '')
    .replace(/\/+$/, '')
    .toLowerCase();
}

function readRoute() {
  const path = readPath();
  if (ROUTES.includes(path)) return path;

  // Old links such as #/work still resolve to the same page.
  const hash = readHash();
  return ROUTES.includes(hash) ? hash : 'home';
}

/** Move to another page and update the URL, without a full reload. */
export function navigate(to) {
  const clean = String(to).replace(/^\/+|\/+$/g, '').toLowerCase();
  const path = ROUTES.includes(clean) ? `/${clean}` : '/';
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

/**
 * Path-driven page state. Home is the default landing page; every other value
 * maps to one destination in the navigation index.
 */
export function useRoute() {
  const [route, setRoute] = useState(readRoute);

  useEffect(() => {
    // Turn an old hash link (#/work) into the clean path (/work).
    const hash = readHash();
    if (ROUTES.includes(hash) && !ROUTES.includes(readPath())) {
      window.history.replaceState({}, '', `/${hash}${window.location.search}`);
    }

    const handleChange = () => setRoute(readRoute());

    window.addEventListener('popstate', handleChange);
    window.addEventListener('hashchange', handleChange);
    return () => {
      window.removeEventListener('popstate', handleChange);
      window.removeEventListener('hashchange', handleChange);
    };
  }, []);

  return route;
}

export default useRoute;
