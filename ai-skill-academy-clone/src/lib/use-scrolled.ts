import { useSyncExternalStore } from 'react';

const THRESHOLD_PX = 8;

const subscribe = (onChange: () => void) => {
  window.addEventListener('scroll', onChange, { passive: true });
  return () => window.removeEventListener('scroll', onChange);
};

/** True once the page has left the top. Renders only when that changes. */
export const useScrolled = () =>
  useSyncExternalStore(subscribe, () => window.scrollY > THRESHOLD_PX);
