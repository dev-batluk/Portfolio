import { useEffect, useState } from 'react';
import { BRAND, getTelegramDmUrl } from '../config/site';
import { Magnetic } from './Magnetic';

const NAV_ITEMS = [
  { href: '#about', label: 'Кто я' },
  { href: '#works', label: 'Работы' },
  { href: '#services', label: 'Услуги' },
] as const;

export function Header() {
  const [isSolid, setIsSolid] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY;
      setIsSolid(scrollY > window.innerHeight * 0.42);
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1,
      );
      setProgress(Math.min(Math.max(scrollY / maxScroll, 0), 1));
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
          ? 'bg-[#05060a]/68 backdrop-blur-lg border-b border-[var(--line)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      {/* 2px top scroll progress bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-[2px] w-full origin-left bg-gradient-to-r from-[#f5efe2] via-[#c9bcff] to-[#ffc2d4] transition-transform duration-75"
        style={{ transform: `scaleX(${progress.toFixed(4)})` }}
      />

      <div className="mx-auto flex max-w-[1160px] items-center justify-between px-5 py-3.5 sm:px-8 sm:py-5">
        <Magnetic strength={0.25} maxShift={6}>
          <a
            href="#top"
            aria-label={`${BRAND.full} — в начало страницы`}
            className="inline-flex min-h-11 min-w-11 items-center font-[family-name:var(--font-display)] text-base font-bold tracking-tight text-[var(--cream)] transition-all duration-300 hover:tracking-wide hover:text-[#ffffff] sm:text-lg"
          >
            {BRAND.short}
          </a>
        </Magnetic>

        <nav aria-label="Основная навигация" className="flex items-center gap-7">
          <ul className="hidden items-center gap-7 md:flex">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="nav-link-underline py-1.5 text-[13px] font-medium uppercase tracking-[0.14em] text-[var(--cream)]/85 hover:text-[var(--cream)]"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <Magnetic strength={0.22} maxShift={7}>
            <a
              href={getTelegramDmUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-floral-primary inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-medium active:scale-[0.98]"
            >
              <span>Написать</span>
            </a>
          </Magnetic>
        </nav>
      </div>
    </header>
  );
}
