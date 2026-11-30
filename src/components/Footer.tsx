import { BRAND, CONTACTS, getTelegramDmUrl } from '../config/site';

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-[var(--line)] bg-[#05060a]/78 backdrop-blur-md">
      <div className="mx-auto grid max-w-[1160px] grid-cols-1 gap-6 px-5 py-10 sm:px-8 md:grid-cols-[1fr_auto_1fr] md:items-center">
        <div className="flex items-center gap-3">
          <a
            href="#top"
            className="font-[family-name:var(--font-display)] text-base font-bold tracking-tight text-[#ffffff]"
          >
            {BRAND.full}
          </a>
          <span
            aria-hidden="true"
            className="text-xs text-[var(--muted)]"
          >
            ·
          </span>
          <span className="rounded-full border border-[var(--line-strong)] px-2.5 py-0.5 font-[family-name:var(--font-display)] text-xs font-bold text-[var(--cream)]">
            {BRAND.short}
          </span>
        </div>

        <nav
          aria-label="Навигация в подвале"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[var(--muted)] md:justify-center"
        >
          <a href="#about" className="transition-colors hover:text-[var(--cream)]">
            Кто я
          </a>
          <a href="#works" className="transition-colors hover:text-[var(--cream)]">
            Работы
          </a>
          <a href="#services" className="transition-colors hover:text-[var(--cream)]">
            Услуги
          </a>
          <a
            href={getTelegramDmUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[var(--cream)]"
          >
            Telegram
          </a>
          <a
            href={CONTACTS.telegramChannelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[var(--cream)]"
          >
            Канал
          </a>
          <a
            href={CONTACTS.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[var(--cream)]"
          >
            GitHub
          </a>
        </nav>

        <p className="text-xs text-[var(--muted)] md:text-right">
          © {BRAND.year} {BRAND.full} · Разработка под ключ
        </p>
      </div>
    </footer>
  );
}
