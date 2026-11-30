import type { CSSProperties } from 'react';
import { CONTACTS, getTelegramDmUrl } from '../config/site';
import { ChannelIcon, GithubIcon, TelegramIcon } from './Icons';
import { Magnetic } from './Magnetic';

export function ContactsSection() {
  return (
    <section
      id="contacts"
      className="mx-auto max-w-[1160px] px-5 py-24 text-center sm:px-8 sm:py-32"
    >
      <div className="reveal-text relative">
        <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
          Контакты
        </p>
        <h2 className="mt-3 font-[family-name:var(--font-display)] text-[clamp(34px,7vw,92px)] font-bold leading-[0.98] tracking-[-0.045em] text-[#ffffff]">
          есть проект?
        </h2>
        <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-[var(--muted)]">
          Напишите в Telegram — обсудим вашу задачу, прикинем сроки и формат запуска под ключ.
        </p>
      </div>

      <div
        className="reveal mx-auto mt-10 flex max-w-2xl flex-col items-stretch gap-3 sm:mt-12 md:flex-row md:items-center md:justify-center md:gap-4"
        style={{ '--reveal-delay': '80ms' } as CSSProperties}
      >
        {/* Главная кнопка по центру на десктопе и сверху на мобильном */}
        <Magnetic strength={0.22} maxShift={8} className="order-1 md:order-2">
          <a
            href={getTelegramDmUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-floral-primary flex min-h-14 w-full items-center justify-center gap-2.5 rounded-full px-7 text-sm font-medium active:scale-[0.98] md:min-w-[240px]"
          >
            <TelegramIcon className="h-4 w-4" />
            <span>Написать в Telegram</span>
          </a>
        </Magnetic>

        {/* Боковые кнопки */}
        <div className="order-2 grid grid-cols-2 gap-3 md:contents">
          <Magnetic strength={0.22} maxShift={7} className="md:order-1">
            <a
              href={CONTACTS.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-floral-ghost flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-medium active:scale-[0.98] md:min-h-14 md:min-w-[180px]"
            >
              <GithubIcon className="h-4 w-4" />
              <span>GitHub</span>
            </a>
          </Magnetic>

          <Magnetic strength={0.22} maxShift={7} className="md:order-3">
            <a
              href={CONTACTS.telegramChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-floral-ghost flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-medium active:scale-[0.98] md:min-h-14 md:min-w-[180px]"
            >
              <ChannelIcon className="h-4 w-4" />
              <span>TG-канал</span>
            </a>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
