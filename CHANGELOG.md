# Changelog

Формат основан на [Keep a Changelog](https://keepachangelog.com/ru/1.0.0/).

## [Unreleased]

### Added

- Публичное портфолио автора (`/u/[username]`, `src/components/portfolio/`).
- VK session routes и endpoint для сохранения publish-токена.
- Маршруты `src/app/api/users/` для профилей и портфолио.
- Утилиты `pluralRu.ts` и `vkIdExchange.ts`.
- Единый проектный формат: `PROJECT.md`, `STATE.md`, `COCKPIT.md`, `SPOTLIGHT.md`.
- Документация: `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, `LICENSE`, `CHANGELOG.md`.

### Changed

- Кабинет: рефактор `CabinetClient`, `MyPromptsTab`, `OverviewTab`, добавлена статистика загрузок (`cabinetUploadsStats.ts`).
- Лента и карточки: обновлены `FeedCard`, `MasonryImageGrid`, `TextPromptCard`, `globals.css`, `feed/page.tsx`.
- Админ-модерация: крупный рефактор страницы и `approve/route.ts`.
- `.env.example`, `package.json`, `.env.local` — правки конфигурации.

### Removed

- `.env` и `.env.local` убраны из git tracking; добавлен `.gitignore`.
- Очистка git от артефактов сборки `out/`.

### Fixed

- Редиректы после логина через `window.location.href` для предотвращения cookie race conditions.
- Public profile double URI encoding 404.
- VK ID: реврайт виджета на Kate Mobile OAuth для обхода IP binding.
- Стабильные stats callback в кабинете.

## [2.1.0] — 2026-04-09

### Added

- Светлая/тёмная тема с design tokens.
- VK-интеграция: Kate Mobile OAuth, обход IP binding, превью обложки вместо iframe.
- Публичные профили (`/u/[username]`).
- SYNTX CTA как featured action на странице промпта.
- Битва промптов (`BattleArena`) и голосование.
- Список нейросетей при публикации промпта.

### Fixed

- Cookie race conditions после логина.
- Public profile double URI encoding 404.
- Стабильные stats callback в кабинете.

## [2.0.0] и ранее

### Added

- Базовая лента промптов, категории, загрузка и модерация.
- Авторизация: Telegram Login Widget, Google/VK OAuth, email OTP.
- Гримуар, личный кабинет, генерация через SSE.
- Docker-контейнеризация и GitHub Actions CI.

---

[Unreleased]: https://github.com/Shugar86/magikbook/compare/v2.1.0...HEAD
[2.1.0]: https://github.com/Shugar86/magikbook/compare/v2.0.0...v2.1.0
