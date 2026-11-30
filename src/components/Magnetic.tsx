import { useRef, type PointerEvent, type ReactNode } from 'react';

interface MagneticProps {
  children: ReactNode;
  strength?: number;
  maxShift?: number;
  className?: string;
}

export function Magnetic({
  children,
  strength = 0.22,
  maxShift = 8,
  className = '',
}: MagneticProps) {
  const wrapRef = useRef<HTMLDivElement>(null);

  const canMagnetize = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = wrapRef.current;
    if (!el || !canMagnetize()) return;

    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width * 0.5);
    const dy = e.clientY - (rect.top + rect.height * 0.5);

    const tx = Math.max(-maxShift, Math.min(maxShift, dx * strength));
    const ty = Math.max(-maxShift, Math.min(maxShift, dy * strength));
    const bx = Math.max(
      0,
      Math.min(100, ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100),
    );
    const by = Math.max(
      0,
      Math.min(100, ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100),
    );

    el.style.transition = 'transform 0.16s cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
    el.style.setProperty('--bx', `${bx.toFixed(1)}%`);
    el.style.setProperty('--by', `${by.toFixed(1)}%`);
    el.style.setProperty('--mx-shift', `${(tx * 0.35).toFixed(2)}px`);
    el.style.setProperty('--my-shift', `${(ty * 0.35).toFixed(2)}px`);
  };

  const handlePointerLeave = () => {
    const el = wrapRef.current;
    if (!el) return;
    el.style.transition = 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = 'translate3d(0, 0, 0)';
    el.style.setProperty('--mx-shift', '0px');
    el.style.setProperty('--my-shift', '0px');
  };

  return (
    <div
      ref={wrapRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`inline-block will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}
