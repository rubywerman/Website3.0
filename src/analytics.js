// Small wrapper around the gtag snippet in public/index.html.
// Safe to call when GA is blocked (ad blockers) or not loaded yet.
export function track(eventName, params = {}) {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }
}
