import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  GridIcon,
  HomeIcon,
  LayersIcon,
  TelegramIcon,
  UserIcon,
} from './Icons';

type SectionId = 'top' | 'about' | 'works' | 'services' | 'contacts';

const DOCK_ITEMS: readonly {
  id: SectionId;
  href: string;
  label: string;
  Icon: typeof HomeIcon;
}[] = [
  { id: 'top', href: '#top', label: 'Главная', Icon: HomeIcon },
  { id: 'about', href: '#about', label: 'Кто я', Icon: UserIcon },
  { id: 'works', href: '#works', label: 'Работы', Icon: GridIcon },
  { id: 'services', href: '#services', label: 'Услуги', Icon: LayersIcon },
  { id: 'contacts', href: '#contacts', label: 'Контакты', Icon: TelegramIcon },
];

interface FloatingDockProps {
  hidden?: boolean;
}

export function FloatingDock({ hidden = false }: FloatingDockProps) {
  const [activeId, setActiveId] = useState<SectionId>('top');
  const [pill, setPill] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const navRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Partial<Record<SectionId, HTMLAnchorElement | null>>>({});

  useEffect(() => {
    const updateActive = () => {
      const vh = Math.max(window.innerHeight, 1);
      const scrollY = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - vh;

      if (maxScroll > 40 && scrollY >= maxScroll - 40) {
        setActiveId('contacts');
        return;
      }

      const probeY = vh * 0.42;
      let current: SectionId = 'top';
      for (const item of DOCK_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, []);

  useLayoutEffect(() => {
    const measure = () => {
      const el = itemRefs.current[activeId];
      if (!el) return;
      setPill({
        left: el.offsetLeft,
        width: el.offsetWidth,
        ready: true,
      });
    };

    measure();
    const navEl = navRef.current;
    let observer: ResizeObserver | null = null;
    if (navEl && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measure);
      observer.observe(navEl);
    }
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [activeId]);

  return (
    <nav
      aria-label="Быстрая навигация по разделам"
      aria-hidden={hidden}
      className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-40 max-w-[calc(100vw-20px)] -translate-x-1/2 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] sm:bottom-6 ${
        hidden
          ? 'pointer-events-none translate-y-4 opacity-0'
          : 'pointer-events-auto translate-y-0 opacity-100'
      }`}
    >
      <div
        ref={navRef}
        className="relative flex items-center gap-0.5 rounded-full border border-[var(--line-strong)] bg-[#0a0b10]/78 p-1.5 shadow-[inset_0_1px_0_rgba(245,239,226,0.18),0_18px_45px_rgba(0,0,0,0.68)] backdrop-blur-2xl sm:gap-1"
      >
        {/* Spring-sliding cream indicator behind active item */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1.5 bottom-1.5 left-0 rounded-full bg-[var(--cream)] shadow-[0_2px_12px_rgba(245,239,226,0.22)] transition-[transform,width,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            width: `${pill.width}px`,
            transform: `translate3d(${pill.left}px, 0, 0)`,
            opacity: pill.ready ? 1 : 0,
          }}
        />

        {DOCK_ITEMS.map((item) => {
          const isActive = activeId === item.id;
          const Icon = item.Icon;
          return (
            <a
              key={item.id}
              ref={(el) => {
                itemRefs.current[item.id] = el;
              }}
              href={item.href}
              aria-label={item.label}
              aria-current={isActive ? 'location' : undefined}
              tabIndex={hidden ? -1 : undefined}
              onClick={() => setActiveId(item.id)}
              className={`relative z-10 inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-medium whitespace-nowrap transition-colors duration-200 sm:px-3.5 sm:text-[13px] ${
                isActive
                  ? 'text-[var(--ink)]'
                  : 'text-[var(--cream)]/72 hover:text-[#ffffff]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span
                className={
                  isActive
                    ? 'inline-block'
                    : 'hidden sm:inline-block'
                }
              >
                {item.label}
              </span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
