import { useEffect, useState, type RefObject } from 'react';
import { cn } from '@/lib/utils';

/**
 * Draws a line from the claim to the missing fees. It runs behind the fee
 * boxes, so it reads as one link joining both.
 */
export function EvidenceLine({
  scene,
  visible,
}: {
  scene: RefObject<HTMLDivElement | null>;
  visible: boolean;
}) {
  const [path, setPath] = useState('');

  useEffect(() => {
    const root = scene.current;
    const claim = root?.querySelector('[data-claim]');
    const fees = root?.querySelectorAll('[data-fee]');
    const firstFee = fees?.[0];
    const lastFee = fees?.[fees.length - 1];
    if (!root || !claim || !firstFee || !lastFee) return;

    // Follows the layout when the width or font changes.
    const observer = new ResizeObserver(() => {
      const origin = root.getBoundingClientRect();
      const from = claim.getBoundingClientRect();
      const fee = firstFee.getBoundingClientRect();
      const end = lastFee.getBoundingClientRect().top - origin.top + 2;
      const x = fee.left + fee.width / 2 - origin.left;
      const right = from.right - origin.left;

      setPath(
        x < right - 4
          ? `M${x} ${from.bottom - origin.top + 5}V${end}`
          : `M${right + 8} ${from.top + from.height / 2 - origin.top}H${x}V${end}`,
      );
    });
    for (const element of [root, claim, firstFee]) observer.observe(element);
    return () => observer.disconnect();
  }, [scene]);

  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
    >
      <path
        d={path}
        pathLength={1}
        strokeDasharray={1}
        strokeWidth={2.5}
        strokeLinejoin="round"
        className={cn(
          'fill-none stroke-success-text motion-reduce:transition-none',
          visible
            ? 'opacity-100 transition-[stroke-dashoffset] duration-(--duration-entrance) ease-in-out [stroke-dashoffset:0]'
            : 'opacity-0 [stroke-dashoffset:1]',
        )}
      />
    </svg>
  );
}
