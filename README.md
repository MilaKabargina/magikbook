# MagikBook ✨

[![License: MIT](https://img.shields.io/badge/License-MIT-9d4edd?style=flat-square)](./LICENSE)
[![Next.js 15](https://img.shields.io/badge/Next.js-15.3-000000?logo=next.js&logoColor=white&style=flat-square)](https://nextjs.org/)
[![React 18](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white&style=flat-square)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white&style=flat-square)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?logo=tailwindcss&logoColor=white&style=flat-square)](https://tailwindcss.com/)
[![Node.js 20](https://img.shields.io/badge/Node.js-20-339933?logo=nodedotjs&logoColor=white&style=flat-square)](https://nodejs.org/)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white&style=flat-square)](./Dockerfile)
[![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?logo=githubactions&logoColor=white&style=flat-square)](./.github/workflows/ci.yml)

> **Библиотека заклинаний для нейросетей.**
> Магия — в правильных словах. Мы просто помогаем их найти.

---

## Что это

**MagikBook** — русскоязычное сообщество и каталог промптов для Midjourney, ChatGPT, Kandinsky, Stable Diffusion и других ИИ-моделей.

Здесь авторы публикуют проверенные формулировки с примерами результатов, а зрители находят готовые «заклинания» и копируют их в один клик. Для создателей — портфолио и битвы, для искателей — быстрый путь от идеи до генерации, без бесконечных поисков по чатам и документации.

---

## Возможности

- 📚 **Лента и категории** — masonry-сетка промптов, фильтры по типу (текст / изображение / видео), популярности и новизне.
- ⚔️ **Битва промптов** — голосуйте за лучший вариант из двух и смотрите рейтинг ELO.
- 🪄 **Гримуар** — сохраняйте любимые промпты в личную коллекцию.
- 🧑‍🎨 **Профиль и портфолио** — публичная страница автора (`/u/[username]`) со всеми публикациями.
- 🤖 **Генерация через SSE** — живой поток сгенерированного результата прямо в интерфейсе.
- 🔐 **Авторизация** — Telegram, VK, Google или email OTP через HttpOnly-cookie.
- 🌗 **Светлая и тёмная тема** — design tokens, переключение в шапке, запоминается в `magikbook-theme`.
- 🐳 **Docker-ready** — собранный образ под Node.js 20 для деплоя за Nginx.

---

## Быстрый старт

```bash
# 1. Клонировать репозиторий
git clone git@github.com:Shugar86/magikbook.git
cd magikbook

# 2. Установить зависимости
npm install

# 3. Подготовить окружение
cp .env.example .env
# Для локальной разработки оставьте BACKEND_URL=http://127.0.0.1:8000
# Укажите NEXT_PUBLIC_VK_APP_ID, если планируете вход через VK.

# 4. Запустить dev-сервер (Turbopack)
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000).

### Сборка для продакшена

```bash
# Проверка типов
npx tsc --noEmit

# Сборка
npm run build

# Запуск на production-порту 3002
npm start -- -p 3002
```

> 📋 Полный чеклист деплоя API + фронта находится в репозитории `magikbook-api`, файл `PRODUCTION_CHECKLIST.md`. Чеклист по фронтенду — в [`docs/PRODUCTION.md`](./docs/PRODUCTION.md).

---

## Архитектура / стек

Этот репозиторий — **Next.js-фронтенд**. Вся бизнес-логика, база данных и ML-инфраструктура живут в отдельном бэкенде `magikbook-api` (FastAPI).

| Область | Технология | Назначение |
|---------|------------|------------|
| Язык | TypeScript 5.8 | Строгая типизация фронтенда и единый доменный контракт |
| Фреймворк | Next.js 15 (App Router) | SSR, RSC, Route Handlers, прокси на API |
| UI | React 18 | Компонентный интерфейс |
| Стили | Tailwind CSS 3 + `tailwindcss-animate` | Утилитарные стили и анимации |
| Motion | Framer Motion | Переходы и интерактив |
| Иконки / тосты | lucide-react, sonner | UX-детали |
| Темы | next-themes | Светлая / тёмная тема |
| Качество | ESLint, Biome, Playwright | Линт, форматирование, e2e |
| Инфра | Docker, Nginx, GitHub Actions | Контейнеризация, прокси, CI |
| Бэкенд | FastAPI (`magikbook-api`) | Данные, авторизация, генерация |

### Как ходят запросы

**Клиент → Next.js → FastAPI:**

```text
Browser → /api/*  →  Next.js rewrites  →  BACKEND_URL + /api/*  →  FastAPI
```

**SSR / RSC:**

```text
Next.js Server → fetch(BACKEND_URL + "/api/...") → FastAPI
```

> ⚠️ **Железное правило:** клиентский JS всегда использует относительные `/api/*`, а сервер Next.js — `BACKEND_URL`. Никогда не используйте `NEXT_PUBLIC_*` с Docker-hostname в серверном коде.

---

## Структура проекта

```text
magikbook/
├── .github/workflows/      # CI: type-check + build
├── docs/                   # Дополнительная документация
│   └── PRODUCTION.md       # Чеклист деплоя фронтенда
├── public/                 # Статика: шрифты, иконки, OG-изображения
├── src/
│   ├── app/                # App Router: страницы, layout, модалки, API-роуты
│   │   ├── api/            # Next.js Route Handlers (прокси / адаптеры)
│   │   ├── admin/          # Админ-панель (модерация)
│   │   ├── cabinet/        # Личный кабинет автора
│   │   ├── feed/           # Лента промптов
│   │   ├── prompt/         # Страница промпта
│   │   ├── submit/         # Публикация нового промпта
│   │   ├── u/              # Публичные профили / портфолио
│   │   └── ...             # Остальные маршруты
│   ├── components/         # React-компоненты
│   │   ├── cabinet/        # Компоненты кабинета
│   │   └── portfolio/      # Компоненты портфолио
│   ├── lib/                # Утилиты: auth, сессия, VK-видео, плюрализация
│   └── types/              # Единый доменный контракт TypeScript
├── .env.example            # Шаблон переменных окружения
├── Dockerfile              # Production-образ
├── next.config.js          # Rewrites на бэкенд, image domains, serverActions
├── tailwind.config.ts      # Тема и design tokens
└── tsconfig.json           # Конфигурация TypeScript
```

---

## 📍 С чего начать чтение

Чтобы разобраться в проекте за ~15 минут, читай в таком порядке:

1. **`next.config.js`** — железное правило архитектуры: браузер ходит на `/api/*`, Next.js проксирует на `BACKEND_URL`. Понять это — понять весь фронт.
2. **`src/app/`** — роуты App Router: `feed`, `generate`, `grimoire`, профиль. Server Components по умолчанию.
3. **`src/app/feed/page.tsx`** — типовой серверный компонент: как страница тянет данные с бэкенда и рендерит ленту.

## Примеры

### Добавить новый API-адаптер

```ts
// src/app/api/example/route.ts
import { NextResponse } from 'next/server';

export async function GET() {
  const backendUrl = process.env.BACKEND_URL || 'http://127.0.0.1:8000';
  const res = await fetch(`${backendUrl}/api/example`, {
    cache: 'no-store',
  });

  if (!res.ok) {
    return NextResponse.json(
      { error: 'Backend unavailable' },
      { status: res.status }
    );
  }

  const data = await res.json();
  return NextResponse.json(data);
}
```

### Использовать единый тип Prompt

```ts
import type { Prompt } from '@/types';

function copyToClipboard(prompt: Prompt) {
  navigator.clipboard.writeText(prompt.prompt_text);
}
```

### Запуск линтера и форматирования

```bash
npm run lint        # TypeScript + ESLint
npm run format      # Biome
```

---

## Дорожная карта и история изменений

См. [CHANGELOG.md](./CHANGELOG.md).

## Участие

Хотите помочь? См. [CONTRIBUTING.md](./CONTRIBUTING.md). Мы используем ветки `feature/*` / `fix/*`, Pull Request в `main` и зелёный CI.

## Лицензия

[MIT](./LICENSE) © 2026 Shugar86
