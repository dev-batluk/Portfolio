import type { CSSProperties, PointerEvent } from 'react';
import { SERVICES, buildTelegramOrderUrl } from '../config/site';
import { ArrowUpRightIcon } from './Icons';
import { Magnetic } from './Magnetic';

export function ServicesSection() {
  const handleRowPointerMove = (e: PointerEvent<HTMLLIElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <section id="services" className="mx-auto max-w-[1160px] px-5 py-20 sm:px-8 sm:py-28">
      <div className="reveal-text grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
            Форматы работы
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-[clamp(30px,5vw,62px)] font-bold leading-[1.02] tracking-[-0.04em] text-[#ffffff]">
            услуги и прайс
          </h2>
        </div>
        <p className="text-sm leading-relaxed text-[var(--muted)] lg:col-span-5 lg:text-right">
          Нажмите «Заказать» — откроется диалог в Telegram с готовым текстом под выбранный формат.
        </p>
      </div>

      <ul className="mt-10 divide-y divide-[var(--line)] border-t border-b border-[var(--line)] sm:mt-12">
        {SERVICES.map((service, idx) => (
          <li
            key={service.id}
            onPointerMove={handleRowPointerMove}
            className="reveal service-row-spotlight group relative grid grid-cols-1 gap-4 px-2 py-6 transition-all duration-300 hover:bg-white/[0.035] hover:backdrop-blur-md sm:px-5 lg:grid-cols-[44px_minmax(0,1.05fr)_minmax(0,1.3fr)_250px_156px] lg:items-center lg:gap-6 lg:py-7"
            style={{ '--reveal-delay': `${idx * 70}ms` } as CSSProperties}
          >
            {/* Soft iridescent left accent bar on hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-4 bottom-4 left-0 w-[2px] origin-center scale-y-0 rounded-full bg-gradient-to-b from-[#ffc2d4] via-[#c9bcff] to-[#a9d4ff] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100"
            />

            <span className="hidden font-[family-name:var(--font-display)] text-xs font-bold tracking-[0.12em] text-[var(--muted)] transition-colors group-hover:text-[var(--cream)] lg:block">
              0{idx + 1}
            </span>

            <div className="flex items-baseline gap-3 lg:block">
              <span className="font-[family-name:var(--font-display)] text-xs font-bold tracking-[0.12em] text-[var(--muted)] lg:hidden">
                0{idx + 1}
              </span>
              <h3 className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-[#ffffff] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5 sm:text-xl">
                {service.title}
              </h3>
            </div>

            <p className="text-sm leading-relaxed text-[var(--muted)] transition-colors duration-200 group-hover:text-[var(--cream)]/88">
              {service.description}
            </p>

            <div className="flex items-center justify-between gap-4 pt-1 lg:contents">
              <span className="font-[family-name:var(--font-display)] text-base font-bold whitespace-nowrap text-[var(--cream)] transition-colors duration-300 group-hover:text-[#ffffff] lg:text-right sm:text-lg">
                {service.price}
              </span>

              <Magnetic strength={0.22} maxShift={7} className="lg:w-full">
                <a
                  href={buildTelegramOrderUrl(service.telegramMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-floral-ghost inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full px-5 text-sm font-medium active:scale-[0.98] lg:w-full"
                >
                  <span>Заказать</span>
                  <ArrowUpRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </Magnetic>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
