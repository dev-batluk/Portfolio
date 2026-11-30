import { useEffect, useRef } from 'react';
import type { ProjectItem } from '../config/site';
import { ArrowUpRightIcon, CloseIcon, KeyIcon, TelegramIcon } from './Icons';
import { Magnetic } from './Magnetic';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 10);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#030408]/78 p-0 backdrop-blur-md sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="relative flex max-h-[92svh] w-full max-w-2xl animate-[modal-in_0.28s_cubic-bezier(0.16,1,0.3,1)_both] flex-col overflow-hidden rounded-t-2xl border border-[var(--line-strong)] bg-[#0b0c12]/90 text-[var(--cream)] shadow-2xl backdrop-blur-xl sm:rounded-2xl">
        {/* Sticky modal header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] px-5 py-4 sm:px-7 sm:py-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
              {project.index} · {project.category}
            </p>
            <h3
              id="project-modal-title"
              className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-[#ffffff] sm:text-2xl"
            >
              {project.title}
            </h3>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно проекта"
            className="btn-floral-ghost inline-grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
          <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-[#050507]">
            <img
              src={project.previewImage}
              alt={`Интерфейс проекта ${project.title}`}
              width={960}
              height={600}
              className="aspect-[16/10] w-full object-cover object-top"
            />
          </div>

          <p className="text-sm leading-relaxed text-[var(--cream)]/92 sm:text-base">
            {project.shortDesc}
          </p>

          <div className="border-t border-[var(--line)] pt-5">
            <h4 className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
              Техническое задание
            </h4>
            <p className="mt-2.5 text-sm font-medium leading-relaxed text-[var(--cream)]">
              {project.tzGoal}
            </p>
            <ul className="mt-3.5 space-y-2.5 text-sm leading-relaxed text-[var(--muted)]">
              {project.tzBullets.map((item) => (
                <li key={item} className="flex gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--cream)]/75"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-[var(--line)] pt-5">
            <h4 className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
              Стек реализации
            </h4>
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <li
                  key={tech}
                  className="rounded-md border border-[var(--line-strong)] bg-white/[0.04] px-3 py-1 text-xs font-medium text-[var(--cream)]"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </div>

          {project.demoNote && (
            <div className="flex items-start gap-2.5 border-t border-[var(--line)] pt-4 text-xs leading-relaxed text-[var(--cream)]/85 sm:text-sm">
              <KeyIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cream)]/80" />
              <span>{project.demoNote}</span>
            </div>
          )}
        </div>

        {/* Sticky modal footer with action buttons */}
        <div className="flex flex-col gap-2.5 border-t border-[var(--line)] bg-[#0b0c12]/95 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <Magnetic strength={0.18} maxShift={6} className="flex-1">
            <a
              href={project.siteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-floral-primary inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-medium active:scale-[0.98]"
            >
              <span>Открыть сайт</span>
              <ArrowUpRightIcon className="h-4 w-4" />
            </a>
          </Magnetic>

          <Magnetic strength={0.18} maxShift={6} className="flex-1">
            <a
              href={project.secondaryLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-floral-ghost inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-medium active:scale-[0.98]"
            >
              {project.secondaryLink.kind === 'bot' && (
                <TelegramIcon className="h-4 w-4" />
              )}
              <span>{project.secondaryLink.label}</span>
              <ArrowUpRightIcon className="h-4 w-4" />
            </a>
          </Magnetic>
        </div>
      </div>
    </div>
  );
}
