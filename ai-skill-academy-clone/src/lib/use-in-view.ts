import { useEffect, useState, type RefObject } from 'react';

/**
 * True once at least 35% of the element has been visible. With `live` it is
 * true whenever any part is visible, and false again on leaving.
 */
export function useInView(
  ref: RefObject<Element | null>,
  { live = false } = {},
) {
  const [inView, setInView] = useState(false);
  const settled = inView && !live;

  useEffect(() => {
    const element = ref.current;
    if (!element || settled) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry && (live || entry.isIntersecting)) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold: live ? 0 : 0.35 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, live, settled]);

  return inView;
}
