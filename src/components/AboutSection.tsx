import type { CSSProperties, PointerEvent } from 'react';
import { ABOUT_COPY } from '../config/site';

function trackSpotlight(e: PointerEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
}

function PillarMicroScene({ index }: { index: number }) {
  if (index === 0) {
    // 01: Под ключ — pipeline UI -> API -> Бот -> Прод with calm light pulse
    const nodes = ['UI', 'API', 'Бот', 'Прод'] as const;
    return (
      <div
        aria-hidden="true"
        className="relative mb-5 flex h-28 flex-col justify-between overflow-hidden rounded-xl border border-[var(--line)] bg-[#06070c]/70 px-4 py-3.5"
      >
        <div className="flex items-center justify-between text-[11px] font-medium text-[var(--muted)]">
          <span>Полный цикл</span>
          <span className="inline-flex items-center gap-1.5 text-[var(--cream)]/85">
            <span className="h-1.5 w-1.5 rounded-full bg-[#4ade80] shadow-[0_0_8px_rgba(74,222,128,0.8)]" />
            Live
          </span>
        </div>

        <div className="relative flex items-center justify-between">
          <div className="absolute inset-x-4 top-1/2 h-px -translate-y-1/2 overflow-hidden bg-[var(--line)]">
            <div className="bento-flow-anim h-full w-14 bg-gradient-to-r from-transparent via-[#f5efe2] to-[#c9bcff] animate-[bento-flow_4.2s_ease-in-out_infinite]" />
          </div>
          {nodes.map((node) => (
            <span
              key={node}
              className="relative z-10 rounded-md border border-[var(--line-strong)] bg-[#0e1018] px-2.5 py-1 text-[11px] font-medium text-[var(--cream)] shadow-[inset_0_1px_0_rgba(245,239,226,0.14)] transition-colors duration-300 group-hover:border-[#c9bcff]/55"
            >
              {node}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (index === 1) {
    // 02: Короткие сроки — milestone track with luminous sweep
    const steps = ['Старт', 'Демо', 'Запуск'] as const;
    return (
      <div
        aria-hidden="true"
        className="relative mb-5 flex h-28 flex-col justify-between overflow-hidden rounded-xl border border-[var(--line)] bg-[#06070c]/70 px-4 py-3.5"
      >
        <div className="flex items-center justify-between text-[11px] font-medium text-[var(--muted)]">
          <span>Первые этапы</span>
          <span className="rounded-full border border-[var(--line)] bg-white/[0.04] px-2.5 py-0.5 text-[var(--cream)]/90">
            Демо · 2–3 дня
          </span>
        </div>

        <div>
          <div className="relative h-1 w-full overflow-hidden rounded-full bg-[var(--line)]">
            <div className="bento-progress-anim h-full w-full origin-left rounded-full bg-gradient-to-r from-[#f5efe2]/85 via-[#c9bcff]/80 to-[#ffc2d4]/75 animate-[bento-progress_4.8s_cubic-bezier(0.16,1,0.3,1)_infinite]" />
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px] font-medium text-[var(--muted)]">
            {steps.map((step, sIdx) => (
              <span
                key={step}
                className={
                  sIdx === 1
                    ? 'text-[var(--cream)]'
                    : 'transition-colors duration-300 group-hover:text-[var(--cream)]/85'
                }
              >
                {step}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 03: Любая сложность — minimal radial hub connecting ./b to domains
  const domains = [
    { label: 'Web', pos: 'top-3 left-3.5' },
    { label: 'E-com', pos: 'top-3 right-3.5' },
    { label: 'CRM', pos: 'bottom-3 left-3.5' },
    { label: 'ИИ', pos: 'bottom-3 right-3.5' },
  ] as const;

  const wirePaths = [
    { d: 'M120 56 L34 24', delay: '0s' },
    { d: 'M120 56 L206 24', delay: '-0.9s' },
    { d: 'M120 56 L34 88', delay: '-1.8s' },
    { d: 'M120 56 L206 88', delay: '-2.7s' },
  ] as const;

  return (
    <div
      aria-hidden="true"
      className="relative mb-5 flex h-28 items-center justify-center overflow-hidden rounded-xl border border-[var(--line)] bg-[#06070c]/70"
    >
      <svg
        viewBox="0 0 240 112"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        fill="none"
      >
        {wirePaths.map((wire) => (
          <g key={wire.d}>
            <path
              d={wire.d}
              stroke="rgba(245,239,226,0.16)"
              strokeWidth="1"
            />
            <path
              d={wire.d}
              pathLength={100}
              stroke="rgba(201,188,255,0.82)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeDasharray="18 82"
              className="bento-signal-anim animate-[bento-signal_3.6s_linear_infinite]"
              style={{ animationDelay: wire.delay }}
            />
          </g>
        ))}
      </svg>

      <span className="relative z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line-strong)] bg-[#10121b] font-[family-name:var(--font-display)] text-[11px] font-bold text-[var(--cream)] shadow-[0_0_24px_rgba(201,188,255,0.18)]">
        ./b
      </span>

      {domains.map((item) => (
        <span
          key={item.label}
          className={`absolute z-10 ${item.pos} inline-flex items-center gap-1.5 rounded-md border border-[var(--line)] bg-[#0c0d14] px-2 py-0.5 text-[11px] font-medium text-[var(--cream)]/90 transition-colors duration-300 group-hover:border-[var(--line-strong)]`}
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#c9bcff]" />
          {item.label}
        </span>
      ))}
    </div>
  );
}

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

      {/* Balanced 2-column narrative */}
      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
        <p
          className="reveal-text text-xl font-medium leading-snug text-[var(--cream)] sm:text-2xl lg:col-span-6"
          style={{ '--reveal-delay': '60ms' } as CSSProperties}
        >
          {ABOUT_COPY.lead}
        </p>
        <p
          className="reveal-text text-base leading-relaxed text-[var(--muted)] sm:text-[17px] lg:col-span-6"
          style={{ '--reveal-delay': '110ms' } as CSSProperties}
        >
          {ABOUT_COPY.body}
        </p>
      </div>

      {/* 3-column faceted glass Bento grid with passive micro-scenes */}
      <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
        {ABOUT_COPY.pillars.map((pillar, idx) => (
          <article
            key={pillar.title}
            onPointerMove={trackSpotlight}
            className="reveal glass-panel glass-spotlight group flex flex-col rounded-2xl p-5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 sm:p-6"
            style={{ '--reveal-delay': `${(idx + 1) * 85}ms` } as CSSProperties}
          >
            <div className="relative z-10 flex flex-1 flex-col">
              <PillarMicroScene index={idx} />

              <div className="flex items-center justify-between gap-3">
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold tracking-tight text-[#ffffff] transition-transform duration-300 group-hover:translate-x-0.5">
                  {pillar.title}
                </h3>
                <span className="tnum text-xs font-medium tracking-[0.14em] text-[var(--muted)] transition-colors group-hover:text-[var(--cream)]">
                  0{idx + 1}
                </span>
              </div>

              <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted)]">
                {pillar.description}
              </p>
            </div>
          </article>
        ))}
      </div>

      {/* Tech stack with pointer-tracked pill border spotlight */}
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
                    onPointerMove={trackSpotlight}
                    className="reveal glass-spotlight relative rounded-lg border border-[var(--line)] bg-white/[0.03] px-3.5 py-1.5 text-sm font-medium text-[var(--cream)] shadow-[inset_0_1px_0_rgba(245,239,226,0.08)] backdrop-blur-sm transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white/[0.07]"
                    style={
                      {
                        '--reveal-delay': `${160 + gIdx * 70 + tIdx * 35}ms`,
                      } as CSSProperties
                    }
                  >
                    <span className="relative z-10">{tech}</span>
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
