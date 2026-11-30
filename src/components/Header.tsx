import { useEffect, useRef, useState } from 'react';
import { BRAND, STATUS_BADGE, getTelegramDmUrl } from '../config/site';
import { DoubleArrowUpRight } from './Icons';
import { Magnetic } from './Magnetic';

export function Header() {
  const [isSolid, setIsSolid] = useState(false);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY;
      const nextSolid = scrollY > window.innerHeight * 0.42;
      setIsSolid((prev) => (prev === nextSolid ? prev : nextSolid));

      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1,
      );
      const progress = Math.min(Math.max(scrollY / maxScroll, 0), 1);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
        isSolid
          ? 'border-b border-[var(--line)] bg-[#05060a]/72 backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      {/* 2px top scroll progress bar updated directly on DOM ref */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-[2px] w-full origin-left bg-gradient-to-r from-[#f5efe2] via-[#c9bcff] to-[#ffc2d4]"
        style={{ transform: 'scaleX(0)' }}
      />

      <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-2 px-4 py-3.5 sm:px-8 sm:py-5">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
          <Magnetic strength={0.25} maxShift={6}>
            <a
              href="#top"
              aria-label={`${BRAND.full} — в начало страницы`}
              className="inline-flex min-h-11 min-w-9 items-center font-[family-name:var(--font-display)] text-base font-bold tracking-tight text-[var(--cream)] transition-all duration-300 hover:tracking-wide hover:text-[#ffffff] sm:min-w-11 sm:text-lg"
            >
              {BRAND.short}
            </a>
          </Magnetic>

          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white/[0.045] px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap text-[var(--cream)]/90 shadow-[inset_0_1px_0_rgba(245,239,226,0.12)] backdrop-blur-md sm:px-3 sm:text-xs">
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              <span className="status-ring-anim absolute inset-0 rounded-full bg-[#4ade80] animate-[status-ring_2.4s_cubic-bezier(0.16,1,0.3,1)_infinite]" />
              <span className="relative inline-block h-2 w-2 rounded-full bg-[#4ade80] shadow-[0_0_8px_rgba(74,222,128,0.7)]" />
            </span>
            <span>{STATUS_BADGE.label}</span>
          </div>
        </div>

        <Magnetic strength={0.22} maxShift={7}>
          <a
            href={getTelegramDmUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-floral-primary inline-flex min-h-10 items-center justify-center rounded-full px-4 text-xs font-medium active:scale-[0.98] sm:min-h-11 sm:px-5 sm:text-sm"
          >
            <span className="magnetic-inner gap-1.5">
              <span>Написать</span>
              <DoubleArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
          </a>
        </Magnetic>
      </div>
    </header>
  );
}
