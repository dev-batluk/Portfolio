import type { CSSProperties } from 'react';
import { ABOUT_COPY } from '../config/site';

export function AboutSection() {
  return (
    <section id="about" className="mx-auto max-w-[1160px] px-5 py-20 sm:px-8 sm:py-28">
      <div className="reveal-text grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
            {ABOUT_COPY.eyebrow}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-[clamp(30px,5vw,62px)] font-bold leading-[1.02] tracking-[-0.04em] text-[#ffffff]">
            {ABOUT_COPY.heading}
          </h2>
        </div>
        <p className="text-sm leading-relaxed text-[var(--muted)] lg:col-span-5 lg:text-right">
          Полный цикл разработки — от проектирования и UI до сервера, ботов и запуска.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div
          className="reveal-text flex flex-col justify-start lg:col-span-6"
          style={{ '--reveal-delay': '60ms' } as CSSProperties}
        >
          <p className="text-xl font-medium leading-snug text-[var(--cream)] sm:text-2xl">
            {ABOUT_COPY.lead}
          </p>
          <p className="mt-5 text-base leading-relaxed text-[var(--muted)] sm:text-[17px]">
            {ABOUT_COPY.body}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 lg:col-span-6 lg:grid-cols-1 lg:gap-6">
          {ABOUT_COPY.pillars.map((pillar, idx) => (
            <div
              key={pillar.title}
              className="reveal group border-t border-[var(--line-strong)] pt-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#ffffff]"
              style={{ '--reveal-delay': `${(idx + 1) * 85}ms` } as CSSProperties}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold tracking-tight text-[#ffffff] transition-transform duration-300 group-hover:translate-x-1">
                  {pillar.title}
                </h3>
                <span className="text-xs font-medium tracking-[0.14em] text-[var(--muted)] transition-colors group-hover:text-[var(--cream)]">
                  0{idx + 1}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div
        className="reveal mt-14 border-t border-[var(--line)] pt-10"
        style={{ '--reveal-delay': '140ms' } as CSSProperties}
      >
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
          Стек технологий
        </p>

        <div className="mt-5 divide-y divide-[var(--line)]">
          {ABOUT_COPY.techGroups.map((group, gIdx) => (
            <div
              key={group.label}
              className="grid grid-cols-1 gap-3 py-4 first:pt-0 last:pb-0 sm:grid-cols-[240px_1fr] sm:items-center"
            >
              <span className="text-sm font-medium text-[var(--muted)]">
                {group.label}
              </span>
              <ul className="flex flex-wrap gap-2">
                {group.items.map((tech, tIdx) => (
                  <li
                    key={tech}
                    className="reveal rounded-lg border border-[var(--line)] bg-white/[0.03] px-3.5 py-1.5 text-sm font-medium text-[var(--cream)] backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#c9bcff]/70 hover:bg-white/[0.08] hover:shadow-[0_4px_18px_rgba(201,188,255,0.16)]"
                    style={
                      {
                        '--reveal-delay': `${160 + gIdx * 70 + tIdx * 35}ms`,
                      } as CSSProperties
                    }
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
