# MagikBook ✨

**Библиотека заклинаний для нейросетей.**

MagikBook — это русскоязычное сообщество промптов, где творчество встречается с инженерией. Здесь люди находят готовые формулировки для Midjourney, ChatGPT, Kandinsky и других моделей, копируют их в один клик, публикуют собственные, участвуют в битвах и хранят любимое в личном гримуаре.

> Магия — в правильных словах. Мы просто помогаем их найти.

## Что это

MagikBook делает промпт-инжиниринг доступным: вместо долгих поисков по чатам и документации вы получаете каталог проверенных промптов с превью, категориями и примерами результатов. Для авторов — это площадка для портфолио, для искателей — быстрый путь от идеи до генерации.

## Возможности

- 📚 **Лента и категории** — листайте промпты в masonry-сетке, фильтруйте по типу и популярности.
- ⚔️ **Битва промптов** — голосуйте за лучший вариант из двух.
- 🪄 **Гримуар** — сохраняйте любимые промпты в личную коллекцию.
- 🧑‍🎨 **Профиль и портфолио** — страница автора с его публикациями.
- 🤖 **Генерация через SSE** — живой поток результата прямо в интерфейсе.
- 🔐 **Авторизация** — Telegram, VK, Google или email OTP через HttpOnly cookie.
- 🌗 **Светлая и тёмная тема** — переключается в шапке, запоминается в `magikbook-theme`.

## Быстрый старт

```bash
# Клонировать репозиторий
git clone git@github.com:Shugar86/magikbook.git
cd magikbook

# Установить зависимости
npm install

# Подготовить окружение
cp .env.example .env
# Для локальной разработки: BACKEND_URL=http://127.0.0.1:8000

# Запустить dev-сервер
npm run dev
```

Сборка для продакшена:

```bash
npx tsc --noEmit
npm run build
npm start -- -p 3002
```

> Полный чеклист деплоя API + фронта — в репозитории `magikbook-api`, файл `PRODUCTION_CHECKLIST.md`. Чеклист фронта — в [`docs/PRODUCTION.md`](docs/PRODUCTION.md).

## Архитектура / стек

| Область | Технология |
|---------|------------|
| Язык | TypeScript |
| Фреймворк | Next.js 15 (App Router), React 18 |
| Стили | Tailwind CSS 3, `tailwindcss-animate`, CSS variables |
| UI/UX | framer-motion, lucide-react, sonner, next-themes |
| Качество | ESLint, Biome, Playwright |
| Инфра | Docker, Nginx, GitHub Actions |
| Бэкенд | FastAPI (отдельный репозиторий `magikbook-api`) |

### Как ходят запросы

**Браузер → Next.js → FastAPI:**

```
Browser → /api/*  →  Next.js rewrites  →  BACKEND_URL + /api/*  →  FastAPI
```

**SSR / RSC:**

```
Next.js Server → fetch(BACKEND_URL + "/api/...") → FastAPI
```

Правило: клиентский JS всегда использует относительные `/api/*`, а сервер Next.js — `BACKEND_URL`. Никогда не используйте `NEXT_PUBLIC_*` с Docker-hostname в серверном коде.

## Структура проекта

```text
magikbook/
├── src/
│   ├── app/              # Страницы и Route Handlers
│   ├── components/       # UI-компоненты
│   ├── lib/              # Утилиты
│   └── types/            # Общие TypeScript-типы
├── docs/                 # Дополнительная документация
├── public/               # Статика
├── next.config.js        # Rewrites на бэкенд
├── Dockerfile
└── .env.example
```

## Участие

Хотите помочь? См. [`CONTRIBUTING.md`](CONTRIBUTING.md). Мы используем ветки `feature/*` / `fix/*`, PR в `main` и зелёный CI.

## Лицензия

MIT — см. [LICENSE](./LICENSE).
