import { useEffect } from 'react';

const TRACKED = new Set(['home', 'about', 'work', 'gallery', 'contact']);

/**
 * Send one anonymous page view per route change. The server adds coarse
 * country/city, browser and device only; no IP address and no cookies.
 */
export function useTrackVisit(route) {
  useEffect(() => {
    if (!TRACKED.has(route)) return;

    const path = route === 'home' ? '/' : `/${route}`;

    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        path,
        referrer: document.referrer || undefined
      }),
      keepalive: true
    }).catch(() => {
      // Tracking must never break the page.
    });
  }, [route]);
}

export default useTrackVisit;
