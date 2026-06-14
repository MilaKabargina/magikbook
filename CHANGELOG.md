# Changelog

Формат основан на [Keep a Changelog](https://keepachangelog.com/ru/1.0.0/).

## [Unreleased]

### Added

- Публичное портфолио автора (`/u/[username]`, `src/components/portfolio/`).
- VK session routes и endpoint для сохранения publish-токена.
- Маршруты `src/app/api/users/` для профилей и портфолио.
- Утилиты `pluralRu.ts` и `vkIdExchange.ts`.

### Changed

- Кабинет: рефактор `CabinetClient`, `MyPromptsTab`, `OverviewTab`, добавлена статистика загрузок (`cabinetUploadsStats.ts`).
- Лента и карточки: обновлены `FeedCard`, `MasonryImageGrid`, `TextPromptCard`, `globals.css`, `feed/page.tsx`.
- Админ-модерация: крупный рефактор страницы и `approve/route.ts`.
- `.env.example`, `package.json`, `.env.local` — правки конфигурации.
- Очистка git от артефактов сборки `out/`.

## [2.1.0] — 2025-04-25

### Added

- Светлая/тёмная тема с design tokens.
- VK-интеграция: Kate Mobile OAuth, обход IP binding, превью обложки вместо iframe.
- Публичные профили (`/u/[username]`).
- SYNTX CTA как featured action на странице промпта.
- Битва промптов (`BattleArena`) и голосование.

### Fixed

- Cookie race conditions после логина через `window.location.href`.
- Public profile double URI encoding 404.
- Стабильные stats callback в кабинете.

## [2.0.0] и ранее

- Базовая лента промптов, категории, загрузка и модерация.
- Авторизация: Telegram Login Widget, Google/VK OAuth, email OTP.
- Гримуар, личный кабинет, генерация через SSE.
- Docker-контейнеризация и GitHub Actions CI.
