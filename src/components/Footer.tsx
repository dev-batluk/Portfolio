import { BRAND, CONTACTS, getTelegramDmUrl } from '../config/site';

export function Footer() {
  return (
    <footer className="relative z-10 overflow-hidden border-t border-[var(--line)] bg-[#05060a]/55 pb-24 backdrop-blur-md sm:pb-28">
      <div className="mx-auto max-w-[1160px] px-5 pt-10 sm:px-8">
        <nav
          aria-label="Навигация в подвале"
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-[var(--muted)]"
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

        {/* Full-width editorial brand watermark with vertical fade mask */}
        <div
          aria-hidden="true"
          className="pointer-events-none mt-10 select-none overflow-hidden text-center"
          style={{
            maskImage:
              'linear-gradient(to bottom, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 65%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 65%, transparent 100%)',
          }}
        >
          <span className="block font-[family-name:var(--font-display)] text-[clamp(38px,10.5vw,148px)] font-extrabold leading-[0.88] tracking-[-0.055em] whitespace-nowrap text-[var(--cream)]">
            {BRAND.full}
          </span>
        </div>
      </div>
    </footer>
  );
}
