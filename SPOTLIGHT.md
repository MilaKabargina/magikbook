# SPOTLIGHT — magikbook

## Architecture pearls (2-3 files/decisions that make this project tick)

### 1. `src/app/page.tsx` — гибридный SSR-хаб с агрегацией данных

Главная страница — **Server Component** с явным `export const dynamic = 'force-dynamic'` и `cache: 'no-store'` во всех fetch-вызовах. Это сознательное решение: счётчики (`HeroSection`), битва (`BattleArena`), masonry-сетка и «Заклинание дня» должны быть свежими, а не из ISR-кэша.

Паттерн **multi-endpoint aggregation**: три независимых helper-функции (`getHomepageData`, `getBattlePair`, `getMoreImagesForGrid`) тянут данные с FastAPI-бэкенда через `process.env.BACKEND_URL || 'http://magikbook-api:8000'`, затем на сервере маппят snake_case API → camelCase UI через `mapToText` / `mapToMedia`. Дедупликация изображений (`existingIds` + `uniqueMoreImages`) — типичный паттерн «обогатить homepage данными из feed API».

SEO встроен на уровне страницы: `metadata` (OpenGraph, Twitter, canonical `https://magikbook.ru`) + компонент `HomeSeoJsonLd`. Продуктовая логика: визуальный контент (картинки, битва) выше текстовых промптов — явный UX-приоритет.

### 2. `src/types/index.ts` — единый контракт домена с эволюционными алиасами

Центральный файл типов реализует паттерн **«один интерфейс Prompt — много представлений»**. `Prompt` — канонический контракт с бэкендом (snake_case: `prompt_text`, `likes_count`, `vk_video_owner_id`). Производные типы (`TextPrompt`, `FeedItem`, `GrimoireItem`) расширяют базу, не дублируя поля.

Особенно показательно: **дублирование VK-полей** в camelCase и snake_case (`vkVideoOwnerId` / `vk_video_owner_id`) — признак миграции API без breaking change на фронте. Типы покрывают весь продуктовый периметр: битва (`BattlePair`, `BattleVoteRequest`), монетизация (`affiliate_links`), кабинет (`CabinetOverview`, `MyUpload`), генерация (`GenerateRequest`).

Это **schema-as-documentation**: один файл отвечает на вопрос «что такое промпт в MagikBook».

### 3. `src/app/feed/page.tsx` + `src/app/submit/page.tsx` — разделение Server/Client и defensive API

**Feed** — полностью клиентский (`'use client'`), с богатым UI-слоем (Framer Motion, sticky-фильтры, infinite scroll через `fetchFeed` + `handleLoadMore`). Ключевой паттерн: `mapApiPromptToFeedItem` — defensive mapper из `Record<string, unknown>`, нормализующий и camelCase, и snake_case, и VK-поля. Запросы идут через Next.js proxy `/api/feed`, а не напрямую на бэкенд — единая точка для cookies/auth.

**Submit** — образец **production-hardened upload UX**: функция `parseUploadResponse` разбирает ответы upload с учётом nginx 413, HTML-ошибок прокси (502/504) и non-JSON. Hardcoded `AI_MODELS_IMAGE_VIDEO_GROUPS` — каталог нейросетей как UI-константа, `ai_model` уходит в FormData. Auth через `/api/auth/me` с `credentials: 'include'` (HttpOnly cookies), без redirect loops — middleware защищает маршрут, клиент только обновляет UI.

---

## Hidden risks (1-2 places that could bite)

### 1. Дублирование мапперов API → UI без единого слоя

`mapToText` / `mapToMedia` в `page.tsx`, `mapApiPromptToFeedItem` в `feed/page.tsx` — три похожих трансформера с ручной нормализацией полей (`result_image_url ?? resultImageUrl`, VK ids). При добавлении поля в бэкенд легко обновить один mapper и забыть остальные. Типы в `src/types/index.ts` декларируют контракт, но **runtime-маппинг не централизован** — риск рассинхронизации.

### 2. `Math.random()` shuffle в feed ломает UX «тренды/лучшие»

В `fetchFeed` (строки 150–151) каждая порция данных перемешивается: `mappedItems.sort(() => Math.random() - 0.5)`. При фильтрах `trending` / `best` пользователь видит случайный порядок вместо ранжирования с бэкенда. Пагинация (`page + 1`) + shuffle = **дубликаты и пропуски** при подгрузке [uncertain, зависит от того, как бэкенд отдаёт offset]. Тестов на feed-логику в репозитории по этим файлам не видно.

Дополнительно: в `submit/page.tsx` UI пишет «до 10MB» для файлов, а валидация — `50 * 1024 * 1024` — расхождение может путать пользователей до nginx/API.

---

## Reuse gold (what could be copied to another project)

| Паттерн | Где | Зачем копировать |
|---------|-----|------------------|
| `parseUploadResponse` | `submit/page.tsx` | Универсальный разбор upload-ответов через nginx/proxy: 413, HTML вместо JSON, typed hints для пользователя |
| Defensive API mapper | `feed/page.tsx` → `mapApiPromptToFeedItem` | Шаблон нормализации API с двойным naming (snake + camel) и nullable coalescing |
| `dynamic = 'force-dynamic'` + `cache: 'no-store'` | `page.tsx` | Явный контракт «эта страница всегда свежая» для dashboard/homepage с live-счётчиками |
| Единый `Prompt` + производные типы | `src/types/index.ts` | DDD-lite: один источник правды для сущности, алиасы для legacy UI |
| Sticky filter bar + tab config object | `feed/page.tsx` | `tabConfig` с icon/gradient/label — декларативные фильтры, легко расширять |
| Soft auth check без redirect loop | `submit/page.tsx` | `fetch('/api/auth/me')` только для UI-state; защита маршрута — middleware |
| SEO metadata + JSON-LD на entry page | `page.tsx` | Полный стек: Metadata API + structured data компонент |

---

## Key commits vibe (if git history visible)

Последние ~20 коммитов показывают **итеративный продуктовый цикл**, не «big bang refactor»:

- **fix/feat чередуются** — типичный ритм: `feat(feed): video cards` → `fix(cabinet): align stats` → `fix(auth): cookie race conditions`
- **Префиксы conventional commits**: `feat`, `fix`, `refactor`, `chore`, `docs` — дисциплина есть
- **Тематические волны**: VK-интеграция (превью, oauth, Kate Mobile), feed/previews, light/dark theme, cabinet/grimoire, SYNTX CTA
- **Документация как first-class**: `docs: add unified project format (PROJECT.md, STATE.md, COCKPIT.md)`, README/CONTRIBUTING
- **Release tags**: `chore(release): v2.1.0` — версионирование присутствует

Vibe: **solo/small-team shipping** — быстрые фиксы продакшен-багов (nginx 413, cookie race, double URI encoding), параллельно наращивание фич (видео, темы, монетизация). Коммиты на русском и английском вперемешку.

---

## Questions for the author

1. **Почему feed shuffle'ит результаты после API?** Это осознанное «discovery»-решение или временный хак? Как это согласуется с фильтрами `trending` / `best` и пагинацией?

2. **Кто владелец контракта API ↔ frontend?** Дублирование snake_case/camelCase в типах и трёх мапперах — планируется ли единый `@/lib/api/normalizePrompt()` или OpenAPI-generated types?

3. **Как устроен прокси-слой `/api/*`?** Homepage бьёт напрямую в `BACKEND_URL`, feed/submit — через `/api/feed`, `/api/upload`. Это различие намеренное (SSR vs client) или tech debt? [uncertain — next.config rewrites не анализировались в рамках этой задачи]
