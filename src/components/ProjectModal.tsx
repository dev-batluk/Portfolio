import { useEffect, useRef, useState } from 'react';
import type { ProjectItem } from '../config/site';
import {
  CheckIcon,
  CloseIcon,
  CopyIcon,
  DoubleArrowUpRight,
  KeyIcon,
  TelegramIcon,
} from './Icons';
import { Magnetic } from './Magnetic';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

type CopiedField = 'login' | 'password' | null;

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const copyTimerRef = useRef<number>(0);
  const [copiedField, setCopiedField] = useState<CopiedField>(null);

  useEffect(() => {
    setCopiedField(null);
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
      window.clearTimeout(copyTimerRef.current);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [project, onClose]);

  const handleCopy = async (field: 'login' | 'password', value: string) => {
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        copied = document.execCommand('copy');
      } finally {
        document.body.removeChild(textarea);
      }
    }

    if (copied) {
      setCopiedField(field);
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedField(null);
      }, 1800);
    }
  };

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#030408]/82 p-0 backdrop-blur-lg sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="glass-panel relative flex max-h-[92svh] w-full max-w-2xl animate-[modal-in_0.28s_cubic-bezier(0.16,1,0.3,1)_both] flex-col overflow-hidden rounded-t-2xl !border-[var(--line-strong)] !bg-[#0a0b11]/94 text-[var(--cream)] shadow-2xl sm:rounded-2xl">
        {/* Sticky modal header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] px-5 py-4 sm:px-7 sm:py-5">
          <div>
            <p className="tnum text-xs font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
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

          {(project.demoCredentials || project.demoNote) && (
            <div className="space-y-3 border-t border-[var(--line)] pt-4">
              {project.demoCredentials && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted)]">
                    <KeyIcon className="h-3.5 w-3.5 text-[var(--cream)]/80" />
                    Доступ в /admin:
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      void handleCopy('login', project.demoCredentials!.login)
                    }
                    aria-label={`Скопировать логин ${project.demoCredentials.login}`}
                    className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--line-strong)] bg-white/[0.04] px-3 py-1 text-xs font-medium text-[var(--cream)] transition-colors hover:border-[#c9bcff]/70 hover:bg-white/[0.09] active:scale-[0.98]"
                  >
                    <span className="text-[var(--muted)]">Логин:</span>
                    <span className="font-semibold text-[#ffffff]">
                      {project.demoCredentials.login}
                    </span>
                    {copiedField === 'login' ? (
                      <span className="inline-flex items-center gap-1 text-[#4ade80]">
                        <CheckIcon className="h-3.5 w-3.5" />
                        <span>Скопировано</span>
                      </span>
                    ) : (
                      <CopyIcon className="h-3.5 w-3.5 text-[var(--muted)]" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      void handleCopy(
                        'password',
                        project.demoCredentials!.password,
                      )
                    }
                    aria-label={`Скопировать пароль ${project.demoCredentials.password}`}
                    className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--line-strong)] bg-white/[0.04] px-3 py-1 text-xs font-medium text-[var(--cream)] transition-colors hover:border-[#c9bcff]/70 hover:bg-white/[0.09] active:scale-[0.98]"
                  >
                    <span className="text-[var(--muted)]">Пароль:</span>
                    <span className="font-semibold text-[#ffffff]">
                      {project.demoCredentials.password}
                    </span>
                    {copiedField === 'password' ? (
                      <span className="inline-flex items-center gap-1 text-[#4ade80]">
                        <CheckIcon className="h-3.5 w-3.5" />
                        <span>Скопировано</span>
                      </span>
                    ) : (
                      <CopyIcon className="h-3.5 w-3.5 text-[var(--muted)]" />
                    )}
                  </button>
                </div>
              )}

              {project.demoNote && (
                <p className="text-xs leading-relaxed text-[var(--muted)] sm:text-sm">
                  {project.demoNote}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Sticky modal footer with action buttons */}
        <div className="flex flex-col gap-2.5 border-t border-[var(--line)] bg-[#090a10]/95 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <Magnetic strength={0.18} maxShift={6} className="flex-1">
            <a
              href={project.siteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-floral-primary inline-flex min-h-12 w-full items-center justify-center rounded-full px-6 text-sm font-medium active:scale-[0.98]"
            >
              <span className="magnetic-inner gap-2">
                <span>Открыть сайт</span>
                <DoubleArrowUpRight className="h-4 w-4" />
              </span>
            </a>
          </Magnetic>

          <Magnetic strength={0.18} maxShift={6} className="flex-1">
            <a
              href={project.secondaryLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-floral-ghost inline-flex min-h-12 w-full items-center justify-center rounded-full px-6 text-sm font-medium active:scale-[0.98]"
            >
              <span className="magnetic-inner gap-2">
                {project.secondaryLink.kind === 'bot' && (
                  <TelegramIcon className="h-4 w-4" />
                )}
                <span>{project.secondaryLink.label}</span>
                <DoubleArrowUpRight className="h-4 w-4" />
              </span>
            </a>
          </Magnetic>
        </div>
      </div>
    </div>
  );
}
