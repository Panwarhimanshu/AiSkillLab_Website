import { useRef, type PointerEvent, type ReactNode } from 'react';
import { useInView } from '@/lib/use-in-view';

const setPointer = (element: HTMLElement, x: number, y: number) => {
  element.style.setProperty('--px', x.toFixed(2));
  element.style.setProperty('--py', y.toFixed(2));
};

/**
 * Holds an illustration. It plays once when first seen, and its layers shift
 * slightly with a mouse. Touch and reduced motion get the finished picture.
 */
export function Scene({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root);

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    setPointer(
      event.currentTarget,
      ((event.clientX - box.left) / box.width) * 2 - 1,
      ((event.clientY - box.top) / box.height) * 2 - 1,
    );
  };

  return (
    <div
      ref={root}
      data-live={seen || undefined}
      onPointerMove={follow}
      onPointerLeave={(event) => setPointer(event.currentTarget, 0, 0)}
      className={className}
    >
      {children}
    </div>
  );
}
