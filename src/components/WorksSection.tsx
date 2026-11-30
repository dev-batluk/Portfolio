import { useEffect, useRef, type CSSProperties, type PointerEvent } from 'react';
import { PROJECTS, type ProjectItem } from '../config/site';
import {
  ArrowUpRightIcon,
  DoubleArrowUpRight,
  KeyIcon,
  TelegramIcon,
} from './Icons';

interface WorksSectionProps {
  onSelectProject: (project: ProjectItem, triggerEl: HTMLButtonElement) => void;
}

interface ProjectCardProps {
  project: ProjectItem;
  featured: boolean;
  delayMs: number;
  onSelect: (project: ProjectItem, triggerEl: HTMLButtonElement) => void;
}

function ProjectCard({
  project,
  featured,
  delayMs,
  onSelect,
}: ProjectCardProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const previewWrapRef = useRef<HTMLDivElement>(null);
  const animStateRef = useRef({
    active: false,
    rafId: 0,
    targetX: 0,
    targetY: 0,
    curX: 0,
    curY: 0,
  });

  useEffect(() => {
    const state = animStateRef.current;
    return () => {
      window.cancelAnimationFrame(state.rafId);
    };
  }, []);

  const supportsFineHover = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handleCardPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const stepCursorPill = () => {
    const state = animStateRef.current;
    const pillEl = pillRef.current;
    if (!pillEl) {
      state.rafId = 0;
      return;
    }

    state.curX += (state.targetX - state.curX) * 0.18;
    state.curY += (state.targetY - state.curY) * 0.18;
    pillEl.style.transform = `translate3d(${state.curX.toFixed(1)}px, ${state.curY.toFixed(1)}px, 0) translate(-50%, -50%)`;

    const dist =
      Math.abs(state.targetX - state.curX) +
      Math.abs(state.targetY - state.curY);

    if (state.active || dist > 0.35) {
      state.rafId = window.requestAnimationFrame(stepCursorPill);
    } else {
      state.rafId = 0;
    }
  };

  const handlePreviewPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!supportsFineHover() || e.pointerType === 'touch') return;
    const wrapEl = previewWrapRef.current;
    const frameEl = frameRef.current;
    const badgeEl = badgeRef.current;
    const pillEl = pillRef.current;
    if (!wrapEl || !frameEl) return;

    const rect = wrapEl.getBoundingClientRect();
    const px = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const py = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
    const nx = (px / Math.max(rect.width, 1) - 0.5) * 2;
    const ny = (py / Math.max(rect.height, 1) - 0.5) * 2;

    frameEl.style.transition = 'transform 0.16s cubic-bezier(0.22, 1, 0.36, 1)';
    frameEl.style.transform = `rotateX(${(-ny * 2.2).toFixed(2)}deg) rotateY(${(nx * 2.2).toFixed(2)}deg)`;

    if (badgeEl) {
      badgeEl.style.transition = 'transform 0.18s cubic-bezier(0.22, 1, 0.36, 1)';
      badgeEl.style.transform = `translate3d(${(nx * 10).toFixed(1)}px, ${(ny * 7).toFixed(1)}px, 0)`;
    }

    const state = animStateRef.current;
    if (!state.active) {
      state.curX = px;
      state.curY = py;
    }
    state.active = true;
    state.targetX = px;
    state.targetY = py;

    if (pillEl) {
      pillEl.style.opacity = '1';
    }
    if (!state.rafId) {
      state.rafId = window.requestAnimationFrame(stepCursorPill);
    }
  };

  const handlePreviewPointerLeave = () => {
    const frameEl = frameRef.current;
    const badgeEl = badgeRef.current;
    const pillEl = pillRef.current;
    const state = animStateRef.current;

    state.active = false;
    if (pillEl) {
      pillEl.style.opacity = '0';
    }
    if (frameEl) {
      frameEl.style.transition = 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)';
      frameEl.style.transform = 'rotateX(0deg) rotateY(0deg)';
    }
    if (badgeEl) {
      badgeEl.style.transition = 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)';
      badgeEl.style.transform = 'translate3d(0px, 0px, 0)';
    }
  };

  return (
    <button
      type="button"
      onClick={(e) => onSelect(project, e.currentTarget)}
      onPointerMove={handleCardPointerMove}
      className={`reveal work-item glass-panel glass-spotlight group relative flex h-full cursor-pointer flex-col rounded-2xl p-4 text-left active:scale-[0.99] sm:p-6 ${
        featured ? 'md:col-span-2' : ''
      }`}
      style={
        {
          '--reveal-delay': `${delayMs}ms`,
          '--glow-primary': project.accentGlow.primary,
          '--glow-secondary': project.accentGlow.secondary,
        } as CSSProperties
      }
    >
      {/* Per-project radial underglow blooming underneath the showcase */}
      <div
        aria-hidden="true"
        className="work-underglow pointer-events-none absolute -bottom-5 inset-x-8 -z-10 h-16 rounded-full blur-2xl"
      />

      <div
        className={`relative z-10 flex flex-1 flex-col gap-6 ${
          featured ? 'lg:grid lg:grid-cols-12 lg:items-center lg:gap-8' : ''
        }`}
      >
        {/* 3D Tilt Preview Stage */}
        <div
          ref={previewWrapRef}
          onPointerMove={handlePreviewPointerMove}
          onPointerLeave={handlePreviewPointerLeave}
          className={`relative w-full ${featured ? 'lg:col-span-7' : ''}`}
          style={{ perspective: '900px' }}
        >
          <div
            ref={frameRef}
            className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--line)] bg-[#050507] shadow-[0_14px_34px_rgba(0,0,0,0.45)] transition-colors duration-300 group-hover:border-[var(--line-strong)]"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <img
              src={project.previewImage}
              alt={`Превью проекта ${project.title}`}
              width={960}
              height={600}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#05060a]/85 via-[#05060a]/30 to-transparent"
            />

            {/* Touch / fallback corner pill on coarse devices */}
            <span className="pointer-events-none absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[var(--cream)]/92 px-3 py-1 text-xs font-medium text-[var(--ink)] backdrop-blur-sm sm:hidden">
              подробнее
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </span>

            {/* Inertial floating cursor pill on desktop fine pointers */}
            <div
              ref={pillRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 z-20 hidden items-center gap-1.5 rounded-full bg-[var(--cream)] px-3.5 py-1.5 text-xs font-medium whitespace-nowrap text-[var(--ink)] opacity-0 shadow-[0_10px_28px_rgba(0,0,0,0.48)] transition-opacity duration-200 sm:inline-flex"
            >
              <span>Смотреть ТЗ и ссылки</span>
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </div>
          </div>

          {/* Two-layer parallax floating frosted badge (/admin or TG bot) */}
          <div
            ref={badgeRef}
            className="pointer-events-none absolute bottom-3 left-3 z-10 flex items-center gap-2.5 rounded-xl border border-[var(--line-strong)] bg-[#090a10]/82 px-3 py-2 shadow-[inset_0_1px_0_rgba(245,239,226,0.18),0_10px_24px_rgba(0,0,0,0.52)] backdrop-blur-md sm:bottom-4 sm:left-4 sm:px-3.5"
          >
            <span className="inline-grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-[var(--line)] bg-white/[0.06] text-[var(--cream)]">
              {project.floatingBadge.kind === 'bot' ? (
                <TelegramIcon className="h-3.5 w-3.5" />
              ) : (
                <KeyIcon className="h-3.5 w-3.5" />
              )}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--muted)]">
                {project.floatingBadge.eyebrow}
              </p>
              <p className="truncate text-xs font-medium text-[var(--cream)]">
                {project.floatingBadge.title}
              </p>
            </div>
          </div>
        </div>

        {/* Editorial Meta & Copy */}
        <div
          className={`flex flex-1 flex-col ${
            featured ? 'lg:col-span-5 lg:py-2' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-xs font-medium uppercase tracking-[0.12em] text-[var(--muted)]">
            <span className="tnum">{project.index}</span>
            <span className="rounded-full border border-[var(--line)] bg-white/[0.03] px-2.5 py-0.5 text-[11px] tracking-[0.08em] text-[var(--cream)]/85">
              {project.category}
            </span>
          </div>

          <h3
            className={`mt-3.5 font-[family-name:var(--font-display)] font-bold tracking-tight text-[#ffffff] ${
              featured ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
            }`}
          >
            {project.title}
          </h3>

          <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[var(--muted)] sm:text-[15px]">
            {project.shortDesc}
          </p>

          <ul className="mt-4 flex flex-wrap gap-1.5">
            {project.stack.slice(0, featured ? 6 : 4).map((tech) => (
              <li
                key={tech}
                className="rounded-md border border-[var(--line)] bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-[var(--cream)]/85"
              >
                {tech}
              </li>
            ))}
            {project.stack.length > (featured ? 6 : 4) && (
              <li className="tnum rounded-md border border-[var(--line)] bg-white/[0.02] px-2.5 py-1 text-[11px] font-medium text-[var(--muted)]">
                +{project.stack.length - (featured ? 6 : 4)}
              </li>
            )}
          </ul>

          <div className="mt-5 flex items-center justify-between border-t border-[var(--line)] pt-4 text-sm font-medium text-[var(--cream)] transition-colors duration-300 group-hover:border-[var(--line-strong)]">
            <span>Открыть ТЗ и демо</span>
            <DoubleArrowUpRight className="h-4 w-4" />
          </div>
        </div>
      </div>
    </button>
  );
}

export function WorksSection({ onSelectProject }: WorksSectionProps) {
  return (
    <section id="works" className="mx-auto max-w-[1160px] px-5 py-20 sm:px-8 sm:py-28">
      <div className="reveal-text grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
            Проекты
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-[clamp(30px,5vw,62px)] font-bold leading-[1.02] tracking-[-0.04em] text-[#ffffff]">
            избранные работы
          </h2>
        </div>
        <p className="text-sm leading-relaxed text-[var(--muted)] lg:col-span-5 lg:text-right">
          Нажмите на любой проект, чтобы открыть ТЗ, стек и рабочие ссылки.
        </p>
      </div>

      {/* 1 + 2 Editorial Showcase */}
      <div className="mt-12 grid grid-cols-1 gap-7 sm:mt-14 md:grid-cols-2 lg:gap-8">
        {PROJECTS.map((project, idx) => (
          <ProjectCard
            key={project.id}
            project={project}
            featured={idx === 0}
            delayMs={idx * 90}
            onSelect={onSelectProject}
          />
        ))}
      </div>
    </section>
  );
}
