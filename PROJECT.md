# PROJECT — magikbook
Anchor (immutable core). Changing meaning = new project.

## Mission (1-2 sentences, north star)

**MagikBook** — русскоязычная библиотека и сообщество промптов для нейросетей: помогать людям находить, копировать, публиковать и сравнивать промпты для генерации изображений и текста, превращая «магию ИИ» в практичный инструмент.

## Immutable core (3-6 principles that cannot break)

1. **Фронт отделён от API.** Этот репозиторий — только Next.js-клиент; бизнес-логика и данные живут в **magikbook-api** (FastAPI, порт 8000).
2. **Единая точка входа для браузера — `/api/*`.** Клиентский JS всегда ходит на относительные URL; проксирование на бэкенд — через `rewrites` в `next.config.js`, не напрямую на внутренний Docker-хост.
3. **SSR/RSC используют `BACKEND_URL`.** Сервер Next.js обращается к FastAPI по внутреннему адресу (`http://magikbook-api:8000` или `http://127.0.0.1:8000` локально). `NEXT_PUBLIC_*` с Docker-hostname на сервере — запрещённый паттерн.
4. **Сессия — HttpOnly cookie `access_token`.** Не полагаться на `localStorage` для авторизации; проверка состояния — через `/api/auth/me`.
5. **Продакшен фронта — порт 3002 за Nginx.** Домен `magikbook.ru` проксируется на `localhost:3002`; порт 3000 — только dev/дефолт Docker.
6. **Промпт — центральная сущность UX.** Лента, категории, битва, кабинет, гримуар и модерация существуют вокруг создания, сохранения и распространения промптов.

## Key technical decisions (table: Decision | Why)

| Decision | Why |
|----------|-----|
| Next.js 15 App Router + TypeScript | SSR/RSC для SEO и быстрой главной; типобезопасность при росте UI |
| Rewrites `/api/*` → `BACKEND_URL` | Один origin для браузера, CORS упрощается, cookie сессии работают на домене фронта |
| Отдельные Route Handlers в `src/app/api/**` | Тонкие обёртки там, где нужна логика на стороне Next (upload, moderation, generate SSE) |
| `next-themes` + Tailwind | Светлая/тёмная тема без переписывания компонентов |
| HttpOnly cookie вместо JWT в localStorage | Защита от XSS; middleware и layout проверяют cookie на защищённых маршрутах |
| Docker (Node 20 slim) | Воспроизводимая сборка фронта; `BACKEND_URL` задаётся в compose/env |
| CI: `tsc --noEmit` + `next build` | Ловит типовые и сборочные ошибки до merge в `main` |
| `images.unoptimized: true` | Упрощение деплоя при внешних/загруженных URL превью промптов |

## Stack (languages, frameworks, key libs)

| Слой | Технологии |
|------|------------|
| Языки | TypeScript, JavaScript (Node.js 20) |
| Фреймворк | Next.js 15.3.7, React 18 |
| Стили | Tailwind CSS 3, `tailwindcss-animate`, CSS variables (тема) |
| UI/UX | framer-motion, lucide-react, sonner, next-themes |
| Утилиты | clsx, tailwind-merge, class-variance-authority |
| Качество | ESLint (eslint-config-next), Biome (format), Playwright [dev] |
| Инфра | Docker, Nginx (прод), GitHub Actions CI |
| Бэкенд [вне репо] | Python FastAPI/Gunicorn, PostgreSQL — репозиторий **magikbook-api** |

## Key files / entry points

| Путь | Назначение |
|------|------------|
| `package.json` | Скрипты `dev` / `build` / `start` / `lint`; версия 2.1.0 |
| `next.config.js` | Rewrites на бэкенд, лимит Server Actions, images |
| `src/app/layout.tsx` | Корневой layout, провайдеры темы и тостов |
| `src/app/page.tsx` | Главная: герой, битва, masonry-сетка, SEO |
| `src/app/feed/page.tsx` | Лента промптов |
| `src/app/cabinet/page.tsx` | Личный кабинет пользователя |
| `src/app/admin/moderation/page.tsx` | Очередь модерации (admin) |
| `src/middleware.ts` | VK OAuth callback, защита `/submit`, `/cabinet`, `/grimoire`, `/my-prompt`, `/admin` |
| `src/app/api/**/route.ts` | Route Handlers (~40 маршрутов: auth, battle, grimoire, upload, moderation…) |
| `src/components/` | UI: Header, FeedCard, BattleArena, cabinet/*, PromptSyntxCta… |
| `src/types/index.ts` | Общие TypeScript-типы |
| `Dockerfile` | Сборка и запуск контейнера фронта |
| `.env.example` | Шаблон env (`BACKEND_URL`, опционально `NEXT_PUBLIC_*`) |

## Documentation (existing docs links)

| Документ | Содержание |
|----------|------------|
| [README.md](README.md) | Архитектура запросов, страницы, компоненты, auth-потоки |
| [docs/PRODUCTION.md](docs/PRODUCTION.md) | Чеклист продакшена фронта + env API |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Ветки, PR, CI, локальные проверки |
| [.cursorrules](.cursorrules) | Правила для AI-агентов: порты, auth, деплой |
| **magikbook-api** / `PRODUCTION_CHECKLIST.md` | Полный чеклист деплоя API + БД [вне этого репо] |
| **magikbook-api** / `CONTRIBUTING.md` | Согласование релизов с API [вне этого репo] |

## Health (how to check it works)

**Локально:**
```bash
npm install
cp .env.example .env   # BACKEND_URL=http://127.0.0.1:8000
npm run dev            # http://localhost:3000
```

**Сборка:**
```bash
npx tsc --noEmit && npm run build && npm start -- -p 3002
```

**Дымовой прогон (см. также docs/PRODUCTION.md):**
- Главная `/`, лента `/feed`, страница промпта `/prompt/[id]`
- Авторизация → `GET /api/auth/me` возвращает пользователя
- Битва: `/api/battle/pair`, `/api/battle/vote`
- Защищённые маршруты без cookie редиректят на `/?login=true`
- Прод: `https://magikbook.ru` отвечает через Nginx → `:3002`

**CI:** push/PR в `main` — job'ы **TypeScript Check** и **Build** в [`.github/workflows/ci.yml`](.github/workflows/ci.yml).
