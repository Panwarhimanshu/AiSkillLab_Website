import { useLayoutEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

const WORD_MS = 28;

/**
 * Text that arrives word by word whenever it changes. The full text is in the
 * page from the start, so nothing moves and screen readers get it at once.
 */
export function Typed({
  text,
  className,
  delay = 0,
}: {
  text: string;
  className?: string;
  delay?: number;
}) {
  return (
    <span key={text} className={cn('whitespace-pre-line', className)}>
      {text.split(/(?<=\s)/).map((word, index) => (
        <span
          key={index}
          className="pg-word"
          style={{ animationDelay: `${delay + index * WORD_MS}ms` }}
        >
          {word}
        </span>
      ))}
    </span>
  );
}

/** A number that counts from its last value to the new one. */
export function CountTo({
  value,
  format,
  from = 0,
}: {
  value: number;
  format: (value: number) => string;
  from?: number;
}) {
  const element = useRef<HTMLSpanElement>(null);
  const shown = useRef(from);

  // Before paint, so the final value never flashes first.
  useLayoutEffect(() => {
    const node = element.current;
    const start = shown.current;
    if (!node || start === value) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      shown.current = value;
      return;
    }
    node.textContent = format(start);
    const startedAt = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const part = Math.min(Math.max((now - startedAt) / 500, 0), 1);
      shown.current = Math.round(
        start + (value - start) * (1 - (1 - part) ** 3),
      );
      node.textContent = format(shown.current);
      if (part < 1) frame = requestAnimationFrame(tick);
    });
    return () => {
      cancelAnimationFrame(frame);
      // Leave the true value behind if the count is interrupted.
      node.textContent = format(value);
    };
  }, [value, format]);

  return <span ref={element}>{format(value)}</span>;
}
