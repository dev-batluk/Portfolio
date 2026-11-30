# /dev/batluk (`./b`) — Портфолио Fullstack-разработчика

Mobile-first сайт-портфолио с интерактивной 3D-долиной цветов (Three.js + GLSL), плавным посимвольным появлением и физикой заголовка `/dev/batluk`, открытой типографикой, модалками проектов с ТЗ и прямым заказом услуг в Telegram.

## Стек

- **React 19** + **TypeScript** (strict)
- **Vite 6** + **Tailwind CSS v4**
- **Three.js** (процедурные GLSL-шейдеры, отдельный lazy-чанк, оптимизация под смартфоны и `prefers-reduced-motion`)

## Локальный запуск и скрипты

```bash
npm install
npm run dev        # режим разработки
npm run typecheck  # проверка TypeScript
npm run build      # production-сборка в dist/
npm run preview    # локальный предпросмотр dist/
```

## Единая точка конфигурации

Все контакты, проекты, ТЗ и услуги с заготовленными сообщениями для Telegram редактируются в одном файле:

- `src/config/site.ts`

## Публикация на GitHub и деплой на Vercel

1. Создайте пустой репозиторий на GitHub и привяжите его локально:
   ```bash
   git remote add origin https://github.com/dev-batluk/<ВАШ_РЕПОЗИТОРИЙ>.git
   git push -u origin main
   ```
2. Откройте [Vercel](https://vercel.com/new), импортируйте созданный репозиторий — `vercel.json` уже настроен (`framework: vite`, `outputDirectory: dist`, SPA-rewrites, кеширование и заголовки безопасности).
3. Нажмите **Deploy**.
