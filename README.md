# MagikBook Frontend

Клиентское приложение **MagikBook** на **Next.js 15** (App Router, React 18): лента промптов, карточки, битва, кабинет, загрузка на модерацию, генерация через SSE, OAuth и email OTP. Запросы к бэкенду идут через прокси Next.js или SSR с внутренним `BACKEND_URL`.

**Продакшен:** [docs/PRODUCTION.md](docs/PRODUCTION.md). Полный чеклист деплоя (API + фронт): в репозитории `magikbook-api` — файл `PRODUCTION_CHECKLIST.md`.

**Разработка и CI:** [CONTRIBUTING.md](CONTRIBUTING.md) — ветки, PR, проверки Actions, автор коммитов.

---

## Стек

- Next.js 15 (App Router, Server Components где уместно)
- TypeScript
- Tailwind CSS, framer-motion, sonner
- Lucide React
- Светлая/тёмная тема: `next-themes`, переключатель в шапке, ключ в `localStorage`: `magikbook-theme`

---

## Архитектура запросов (важно)

### Клиент (браузер)

```
Browser
   → fetch("/api/...")  // относительный URL
   → Next.js rewrites в next.config.js
   → BACKEND_URL + /api/...
   → FastAPI
```

Все пути **`/api/*`** и **`/uploads/*`** проксируются на `BACKEND_URL` (см. [`next.config.js`](next.config.js)).

### SSR (сервер Next.js)

```
Next.js Server (RSC / route handlers)
   → fetch(process.env.BACKEND_URL + "/api/...")
   → FastAPI
```

Используйте **`BACKEND_URL`** (внутреннее имя Docker, например `http://magikbook-api:8000`). **Не** подставляйте `NEXT_PUBLIC_*` с Docker hostname для серверных `fetch` — это не то же самое, что браузер.

### Запрещено для SSR

Использовать **`NEXT_PUBLIC_API_URL`** с внутренним хостом вроде `magikbook-api` в коде, который выполняется на сервере Next.js при запросах к API — для SSR всегда **`BACKEND_URL`**.

Ленту на FastAPI запрашивать только как **`BACKEND_URL` + `/api/prompts/feed`**; путь **`/api/feed`** существует у Next.js (прокси для браузера), не у FastAPI.

Краткая схема:

```
┌─────────────┐     /api/* rewrite      ┌─────────────────────────────┐
│   Browser   │ ───────────────────────►│ Next.js :3000               │
└─────────────┘                           │  → proxy → BACKEND_URL     │
       │                                  └─────────────┬─────────────┘
       │ SSR / RSC fetch(BACKEND_URL)                     │
       └────────────────────────────────────────────────►│ FastAPI :8000 │
                                                         └───────────────┘
```

---

## Страницы `src/app/`

| Путь | Назначение |
|------|------------|
| `page.tsx` | Главная |
| `layout.tsx` | Корневой layout, провайдеры |
| `feed/page.tsx` | Лента промптов |
| `submit/page.tsx` | Отправка промпта / загрузка |
| `prompt/[id]/page.tsx` | Страница промпта |
| `@modal/(.)prompt/[id]/` | Перехват модалки для промпта |
| `category/[slug]/page.tsx` | Лента по категории |
| `categories/page.tsx` | Список категорий |
| `generate/page.tsx` | Генерация промпта (SSE) |
| `cabinet/page.tsx` | Личный кабинет |
| `grimoire/page.tsx` | Сохранённые промпты (гримуар) |
| `my-prompt/page.tsx` | Мои загрузки |
| `admin/moderation/page.tsx` | Админ: очередь модерации |
| `admin/layout.tsx` | Проверка `is_admin` через `/api/auth/me` |
| `ritual/page.tsx`, `cookies/page.tsx`, `privacy/page.tsx`, `personal-data/page.tsx` | Юридические / инфо страницы |
| `sitemap.ts`, `robots.txt` | SEO |
| `api/**/route.ts` | Route Handlers — прокси или тонкая обёртка над бэкендом |

---

## Ключевые компоненты `src/components/`

| Компонент / группа | Назначение |
|--------------------|------------|
| `Header.tsx` | Шапка, навигация, вход |
| `Footer.tsx` | Подвал |
| `FeedCard.tsx`, `MasonryImageGrid.tsx`, `HorizontalImageFeed.tsx` | Лента и сетка |
| `BattleArena.tsx` | UI битвы двух промптов |
| `HeroSection.tsx`, `HeroActions.tsx` | Блок героя главной |
| `Lightbox.tsx`, `PromptImageViewer.tsx` | Просмотр изображений |
| `TelegramLoginWidget.tsx` | Виджет входа Telegram |
| `DailyPromptMagic.tsx` | Блок дня |
| `TextPromptCard.tsx` | Карточка текстового промпта |
| `CopyButton.tsx` | Копирование в буфер |
| `PromptSyntxCta.tsx`, `SyntxModal.tsx` | CTA и модалки SYNTX |
| `SplashCursor.tsx`, `BannerSlot.tsx` | Оформление / рекламный слот |
| `cabinet/*` | Вкладки кабинета: обзор, сохранённые, мои промпты |

---

## Переменные окружения

Файл [`.env.example`](.env.example):

| Переменная | Обязательно | Описание |
|------------|-------------|----------|
| `BACKEND_URL` | Да | URL FastAPI для SSR и для `rewrites` (Docker: `http://magikbook-api:8000`) |
| `NEXT_PUBLIC_API_URL` | Нет | Публичный URL API только если клиентский JS ходит напрямую на внешний API; при текущей схеме часто пусто |
| `PORT` | Нет | Порт Next (по умолчанию 3000) |

---

## Локальная разработка

```bash
npm install
cp .env.example .env
# Указать BACKEND_URL=http://127.0.0.1:8000 при локальном API
npm run dev
```

Сборка: `npm run build` → `npm start`.

---

## Потоки авторизации

1. **Telegram Login Widget** — данные с виджета отправляются на бэкенд (проксируется как `/api/auth/telegram`), выставляется HttpOnly cookie `access_token`.

2. **Google / VK OAuth** — редирект или popup на стороне фронта, callback-роуты под `/api/auth/google|vk/...`, в итоге cookie `access_token`.

3. **Email OTP** — `send-otp` / `verify-otp` через прокси, затем сессия в cookie.

Во всех случаях сессия хранится в **HttpOnly cookie `access_token`** (см. бэкенд `auth`).

---

## Админка

- Флаг **`is_admin`** задаётся в БД в таблице `users` (поле `is_admin`) или через **`POST /api/admin/grant/{user_id}`** с аккаунта существующего админа.
- Маршрут **`/admin/moderation`** защищён [`src/app/admin/layout.tsx`](src/app/admin/layout.tsx): без cookie — редирект на главную с `login`; при `is_admin === false` — редирект на `/`.
- [`src/middleware.ts`](src/middleware.ts) дополнительно требует cookie для путей `/submit`, `/cabinet`, `/grimoire`, `/my-prompt`, `/admin`.

---

## Docker

Пример см. в конце этого файла в истории; для Compose задайте `BACKEND_URL=http://magikbook-api:8000` у сервиса фронтенда.

---

## Известные проблемы

- **`ERR_NAME_NOT_RESOLVED magikbook-api`** — в клиентский бандл попал Docker hostname через `NEXT_PUBLIC_*`. Решение: клиент ходит на `/api/*`, SSR использует только `BACKEND_URL`.
- Картинки: проверьте rewrite **`/uploads/*`** в [`next.config.js`](next.config.js).

---

## Лицензия

MIT
