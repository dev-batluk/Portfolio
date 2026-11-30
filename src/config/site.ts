/**
 * ============================================================================
 * ЕДИНЫЙ КОНФИГ ПОРТФОЛИО (/dev/batluk · ./b)
 * ----------------------------------------------------------------------------
 * Все контакты, проекты и услуги управляются из этого файла.
 * ============================================================================
 */

export const CONTACTS = {
  /** Ваш username в Telegram без @ (используется и для лички, и для кнопок «Заказать») */
  telegramUsername: 'batluk_danil',
  /** Ссылка на ваш Telegram-канал */
  telegramChannelUrl: 'https://t.me/batluk_dev',
  /** Ссылка на ваш профиль GitHub */
  githubUrl: 'https://github.com/dev-batluk',
} as const;

export function getTelegramDmUrl(): string {
  return `https://t.me/${CONTACTS.telegramUsername}`;
}

export function buildTelegramOrderUrl(message: string): string {
  return `https://t.me/${CONTACTS.telegramUsername}?text=${encodeURIComponent(message)}`;
}

export const BRAND = {
  full: '/dev/batluk',
  short: './b',
  author: 'Данил',
  year: 2026,
} as const;

export const STATUS_BADGE = {
  label: 'открыт к проектам',
} as const;

export const HERO_COPY = {
  headline: '/dev/batluk',
  subtitle:
    'Fullstack-разработчик. Создаю цифровые продукты под ключ — от идеи до запуска в короткие сроки.',
} as const;

export interface AboutPillar {
  title: string;
  description: string;
}

export interface TechGroup {
  label: string;
  items: readonly string[];
}

export const ABOUT_COPY = {
  eyebrow: 'Кто я',
  heading: 'обо мне и подходе',
  lead: 'Меня зовут Данил. Занимаюсь digital-разработкой проектов любой сложности — делаю под ключ и в короткие сроки.',
  body: 'Беру на себя весь цикл: проектирование, интерфейс, серверную логику, базы данных, интеграции с Telegram и ИИ, безопасность и деплой. Вы получаете готовый, быстрый и удобный продукт без лишних звеньев и затянутых согласований.',
  pillars: [
    {
      title: 'Под ключ',
      description: 'От архитектуры и дизайна до продакшена на сервере и подключения ботов.',
    },
    {
      title: 'Короткие сроки',
      description: 'Фокус на результате и прозрачных этапах, чтобы вы быстрее запустили проект.',
    },
    {
      title: 'Любая сложность',
      description: 'От конверсионных лендингов до e-commerce, CRM-систем и автоматизации с ИИ.',
    },
  ] satisfies readonly AboutPillar[],
  techGroups: [
    {
      label: 'Веб',
      items: ['HTML', 'CSS', 'JavaScript', 'TypeScript'],
    },
    {
      label: 'Бэкенд и данные',
      items: ['Go', 'Python', 'SQL', 'Kotlin'],
    },
    {
      label: 'Системная разработка и скрипты',
      items: ['C++', 'C#', 'Rust', 'Lua'],
    },
  ] satisfies readonly TechGroup[],
} as const;

export interface ProjectSecondaryLink {
  label: string;
  url: string;
  kind: 'admin' | 'bot';
}

export interface ProjectItem {
  id: string;
  index: string;
  category: string;
  title: string;
  shortDesc: string;
  previewImage: string;
  siteUrl: string;
  secondaryLink: ProjectSecondaryLink;
  demoNote?: string;
  demoCredentials?: {
    login: string;
    password: string;
  };
  accentGlow: {
    primary: string;
    secondary: string;
  };
  floatingBadge: {
    eyebrow: string;
    title: string;
    kind: 'admin' | 'bot';
  };
  tzGoal: string;
  tzBullets: readonly string[];
  stack: readonly string[];
}

export const PROJECTS: readonly ProjectItem[] = [
  {
    id: 'nevermind',
    index: '01',
    category: 'Fullstack E-commerce',
    title: 'NEVERMIND',
    shortDesc:
      'Интернет-магазин лимитированного streetwear-бренда и скрытая мобильная админ-консоль с учётом остатков и аналитикой.',
    previewImage: '/projects/nevermind.webp',
    siteUrl: 'https://nevermind-portfolio.vercel.app/',
    secondaryLink: {
      label: 'Открыть /admin',
      url: 'https://nevermind-portfolio.vercel.app/admin',
      kind: 'admin',
    },
    demoNote: 'Демо-вход в /admin: логин admin, пароль admin',
    demoCredentials: {
      login: 'admin',
      password: 'admin',
    },
    accentGlow: {
      primary: 'rgba(220, 226, 240, 0.42)',
      secondary: 'rgba(169, 212, 255, 0.26)',
    },
    floatingBadge: {
      eyebrow: '/admin · SQL',
      title: 'Остатки, KPI и заказы',
      kind: 'admin',
    },
    tzGoal:
      'Разработать коммерческий интернет-магазин с серверным расчётом заказов, контролем остатков и защищённой админ-панелью.',
    tzBullets: [
      'Витрина с переключением цветов, каруселью бестселлеров, динамическими разделами каталога и карточкой Quick View с 1.65× лупой.',
      'Корзина и 2-шаговое оформление заказа с серверной проверкой промокодов, расчётом доставки и атомарным списанием остатков по размерам.',
      'Скрытая mobile-first админ-консоль (/admin): KPI и график выручки, обработка заказов с трек-номерами, CRUD каталога, загрузка фото и промокоды.',
      'Двойной SQL-слой (SQLite / Neon Postgres) и автоматическое удаление выполненных заказов через 30 дней по 152-ФЗ.',
      'Защищённые HttpOnly-сессии администратора, валидация запросов, журнал аудита и комплект юридических документов.',
    ],
    stack: [
      'React 19',
      'TypeScript',
      'Vite',
      'Tailwind CSS v4',
      'Node.js API',
      'SQLite / Postgres',
      'GSAP',
      'Zod',
    ],
  },
  {
    id: 'maison-eclat',
    index: '02',
    category: 'Лендинг + Telegram-бот',
    title: 'Maison Éclat',
    shortDesc:
      'Адаптивный лендинг студии эстетики лица и SPA в Новосибирске с онлайн-записью и мгновенной рассылкой заявок в Telegram-бота.',
    previewImage: '/projects/maison-eclat.webp',
    siteUrl: 'https://maison-elcat-portfolio-bhz42lm02-dev-batluk.vercel.app/',
    secondaryLink: {
      label: 'Открыть Telegram-бота',
      url: 'https://t.me/maison_eclat_lead_bot',
      kind: 'bot',
    },
    accentGlow: {
      primary: 'rgba(245, 224, 188, 0.40)',
      secondary: 'rgba(255, 194, 212, 0.26)',
    },
    floatingBadge: {
      eyebrow: '@maison_eclat_lead_bot',
      title: 'Заявка #ME-1042 в Telegram',
      kind: 'bot',
    },
    tzGoal:
      'Создать лёгкий и быстрый сайт для студии эстетики лица с каталогом процедур, онлайн-записью и мгновенной доставкой заявок команде в Telegram.',
    tzBullets: [
      'Интерактивный каталог процедур с табами, живым поиском и автоподстановкой выбранной услуги в форму записи.',
      'Онлайн-форма записи с валидацией контактов, антиспам-защитой и генерацией номера заявки (ME-XXXX).',
      'Telegram-бот (@maison_eclat_lead_bot) с вебхуком и батчевой рассылкой каждой заявки всем подписанным администраторам и группам (/start, /stop, /status).',
      'Галерея работ с просмотром фото, карусель отзывов, юридические документы (152-ФЗ) и SEO-разметка BeautySalon.',
      'Zero-build фронтенд без тяжёлых фреймворков + серверные функции Vercel для мгновенной загрузки со смартфонов.',
    ],
    stack: [
      'HTML5',
      'CSS3',
      'Vanilla JS',
      'Vercel Functions',
      'Telegram Bot API',
      'Upstash Redis',
    ],
  },
  {
    id: 'afina',
    index: '03',
    category: 'Веб-приложение + CRM',
    title: 'AFINA Beauty Studio',
    shortDesc:
      'Веб-приложение для бьюти-пространства с самостоятельной онлайн-записью клиентов и встроенной CRM-панелью.',
    previewImage: '/projects/afina.webp',
    siteUrl: 'https://afina-portfolio-gamma.vercel.app/',
    secondaryLink: {
      label: 'Открыть /admin',
      url: 'https://afina-portfolio-gamma.vercel.app/admin',
      kind: 'admin',
    },
    demoNote:
      'Демо-вход в /admin: логин admin, пароль admin · демо работает на встроенном хранилище (готово к подключению PostgreSQL)',
    demoCredentials: {
      login: 'admin',
      password: 'admin',
    },
    accentGlow: {
      primary: 'rgba(232, 196, 228, 0.40)',
      secondary: 'rgba(201, 188, 255, 0.28)',
    },
    floatingBadge: {
      eyebrow: '/admin · CRM',
      title: '4-шаговая запись и графики',
      kind: 'admin',
    },
    tzGoal:
      'Создать платформу онлайн-записи без регистрации для гостей студии и удобную CRM-панель для управления расписанием и выручкой.',
    tzBullets: [
      'Двойной интерфейс: мобильное веб-приложение с нижним меню-доком и журнальная десктоп-версия с боковой панелью записи.',
      '4-шаговая запись без регистрации с движком расчёта свободных окон по графикам мастеров, перерывам и исключениям по датам.',
      'Встроенная CRM (/admin): дашборд, входящие заявки, история визитов, клиентская база, финансовая аналитика и ручная запись.',
      'Управление мастерами, 24 услугами в 4 направлениях, ценами, графиками и настройками студии прямо из панели.',
      'Защищённый вход администратора (JWT + scrypt), защита от спама и быстрая работа на смартфонах.',
    ],
    stack: [
      'Next.js 15',
      'React 19',
      'TypeScript',
      'Tailwind CSS v4',
      'Framer Motion',
      'Zod',
      'JWT',
    ],
  },
] as const;

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  price: string;
  telegramMessage: string;
}

export const SERVICES: readonly ServiceItem[] = [
  {
    id: 'tg-bot',
    title: 'ТГ-бот',
    description:
      'Приём заявок, рассылки, мини-приложения и автоматизация рутины в Telegram.',
    price: 'от 3 500 ₽',
    telegramMessage:
      'Здравствуйте, Данил! Интересует разработка Telegram-бота (от 3 500 ₽). Расскажу о задаче:',
  },
  {
    id: 'landing-booking',
    title: 'Одностраничный лендинг с функцией записи',
    description:
      'Адаптивный сайт с каталогом услуг, формой записи и мгновенной отправкой заявок.',
    price: 'от 10 000 ₽',
    telegramMessage:
      'Здравствуйте, Данил! Интересует одностраничный лендинг с функцией записи (от 10 000 ₽). Вот детали проекта:',
  },
  {
    id: 'ai-automation',
    title: 'Внедрение ИИ и автоматизация',
    description:
      'ИИ-ассистенты, обработка обращений и связка ваших сервисов в единый процесс.',
    price: 'от 25 000 ₽',
    telegramMessage:
      'Здравствуйте, Данил! Интересует внедрение ИИ и автоматизация процессов (от 25 000 ₽). Задача следующая:',
  },
  {
    id: 'web-app',
    title: 'Веб-приложение',
    description:
      'Интерактивные сервисы, личные кабинеты, системы бронирования и CRM под ваши задачи.',
    price: 'от 35 000 ₽',
    telegramMessage:
      'Здравствуйте, Данил! Хочу обсудить разработку веб-приложения (от 35 000 ₽). Опишу идею:',
  },
  {
    id: 'ecommerce',
    title: 'Интернет-магазин',
    description:
      'Витрина, корзина, промокоды, учёт остатков и удобная админ-панель с аналитикой.',
    price: 'от 55 000 ₽',
    telegramMessage:
      'Здравствуйте, Данил! Интересует разработка интернет-магазина под ключ (от 55 000 ₽). Расскажу про ассортимент и задачи:',
  },
  {
    id: 'custom',
    title: 'Свой проект',
    description:
      'Нестандартная задача под ключ: обсудим цель, оценим сроки и соберём решение.',
    price: 'цена обговаривается',
    telegramMessage:
      'Здравствуйте, Данил! У меня есть идея своего проекта — хочу обсудить реализацию и оценить сроки.',
  },
] as const;
