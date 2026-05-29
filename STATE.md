# STATE — magikbook
*Updated: 30 мая 2026*

## Status (active/paused/experimental/archived + why)

**Active** — продукт в живой разработке и на продакшене (`magikbook.ru`). Ветка `main` синхронизирована с удалённым `vds/main`; последние коммиты — стабилизация auth, VK и UI.

## What is happening now (branch, commits focus, uncommitted)

**Ветка:** `main` @ `a76930e` — `[vds/main]`

**Недавний фокус коммитов (закоммичено):**
- Auth: `window.location.href` после логина — обход race condition cookie vs middleware
- Публичный профиль `/u/[username]`: fix double URI encoding 404
- VK: Kate Mobile OAuth, обход IP binding; превью обложки вместо iframe
- UI: светлая/тёмная тема, design tokens, verify-fix pass
- Feed: унификация превью, video cards, viewer mode для промпта
- Cabinet: стабильные stats, SYNTX CTA, grimoire POST checks
- Prompt: превью/placeholder в модалке и на странице

**Незакоммиченные изменения (рабочая копия):**
- Массовое удаление артефактов сборки `out/` (~450k строк) — очистка dev/build output из git
- `package.json`, `.env.example`, `.env.local` — правки конфигурации
- Кабинет: `CabinetClient`, `MyPromptsTab`, `OverviewTab`, новый `cabinetUploadsStats.ts`
- Лента и карточки: `feed/page.tsx`, `FeedCard`, `MasonryImageGrid`, `TextPromptCard`, `globals.css`
- Админ-модерация: крупный рефактор `admin/moderation/page.tsx`, `approve/route.ts`
- **Новое (untracked):** публичное портфолио `src/components/portfolio/`, маршрут `src/app/api/users/`, VK session/save-publish-token routes, `vkIdExchange.ts`, `pluralRu.ts`, `.eslintrc.json`, `public/images/header-logo.png`

## Blockers (what blocks progress)

| Блокер | Детали |
|--------|--------|
| Незакоммиченная работа | Портфолио, VK session API, рефактор кабинета/модерации — не в `main`, не на проде |
| Зависимость от magikbook-api | Новые эндпоинты (`/api/users/.../portfolio`, VK token) требуют согласованного деплоя API [если ещё не выкатаны — uncertain] |
| `out/` в git status | Нужно решить: добавить в `.gitignore` и зафиксировать удаление, либо восстановить — иначе шум в diff |
| `.agent/workflows/` | Упоминается в `.cursorrules`, но в репозитории не найден — deploy/troubleshoot workflows [uncertain: возможно только на сервере] |
| Build flags | `ignoreBuildErrors: true` и `ignoreDuringBuilds: true` в `next.config.js` — TS/ESLint ошибки могут проскочить в прод |

## Last release / milestone

**Версия пакета:** `2.1.0` (`package.json`)

**Последний значимый milestone (по истории коммитов):**
- Стабильная auth-сессия (cookie + middleware + post-login redirect)
- Публичные профили и VK-интеграция (логин + публикация)
- Тема light/dark и обновлённая лента с превью
- Кабинет: корректные счётчики опубликованных промптов

Точная дата релиза на прод не зафиксирована в репозитории [uncertain].

## Planned (next 3-5 concrete steps)

1. **Закоммитить и выкатить** портфолио (`/u/[username]`), VK session routes и доработки кабинета — после проверки совместимости с API.
2. **Очистить git от `out/`** — добавить/подтвердить `.gitignore`, убрать build-артефакты из индекса.
3. **Дожать админ-модерацию** — завершить рефактор `admin/moderation/page.tsx` и протестировать approve/reject flow.
4. **Прогнать CI локально** (`npm ci && npx tsc --noEmit && npm run build`) перед push в `main`.
5. **Дымовой прогон на проде** по [docs/PRODUCTION.md](docs/PRODUCTION.md): auth, лента, битва, генерация (если `GOOGLE_API_KEY` задан на API).
