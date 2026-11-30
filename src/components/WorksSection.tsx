import type { CSSProperties } from 'react';
import { PROJECTS, type ProjectItem } from '../config/site';
import { ArrowUpRightIcon } from './Icons';

interface WorksSectionProps {
  onSelectProject: (project: ProjectItem, triggerEl: HTMLButtonElement) => void;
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

      <div className="mt-12 grid grid-cols-1 gap-9 sm:mt-14 md:grid-cols-2 lg:grid-cols-3 lg:gap-9">
        {PROJECTS.map((project, idx) => (
          <button
            key={project.id}
            type="button"
            onClick={(e) => onSelectProject(project, e.currentTarget)}
            className="reveal work-item group flex h-full cursor-pointer flex-col text-left active:scale-[0.99]"
            style={{ '--reveal-delay': `${idx * 90}ms` } as CSSProperties}
          >
            <div className="relative mb-5 w-full">
              {/* Soft multi-color underglow blooming beneath the preview on hover */}
              <div
                aria-hidden="true"
                className="work-underglow pointer-events-none absolute -bottom-4 inset-x-4 h-12 rounded-full blur-2xl"
              />

              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--line)] bg-[#050507] transition-colors duration-300 group-hover:border-[var(--line-strong)]">
                <img
                  src={project.previewImage}
                  alt={`Превью проекта ${project.title}`}
                  width={960}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                />
                <span className="pointer-events-none absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[var(--cream)]/95 px-3 py-1 text-xs font-medium text-[var(--ink)] opacity-0 backdrop-blur-sm transition-all duration-200 group-hover:opacity-100">
                  подробнее
                  <ArrowUpRightIcon className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col">
              <div className="flex items-center justify-between gap-2 text-xs font-medium uppercase tracking-[0.12em] text-[var(--muted)]">
                <span>{project.index}</span>
                <span>{project.category}</span>
              </div>

              <h3 className="mt-2.5 font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-[#ffffff] transition-colors duration-200">
                {project.title}
              </h3>

              <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--muted)]">
                {project.shortDesc}
              </p>

              <p className="mt-4 text-xs leading-relaxed text-[var(--cream)]/75">
                {project.stack.slice(0, 4).join(' · ')}
                {project.stack.length > 4
                  ? ` · +${project.stack.length - 4}`
                  : ''}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3.5 text-sm font-medium text-[var(--cream)] transition-colors duration-300 group-hover:border-[var(--line-strong)]">
                <span>Смотреть ТЗ и ссылки</span>
                <ArrowUpRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
