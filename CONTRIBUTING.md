# :sparkles: Как участвовать в MagikBook

Спасибо, что заглянули. MagikBook — живой продукт, и каждый вклад делает библиотеку заклинаний лучше.

---

## Короткий путь

1. **Форкните** репозиторий на GitHub.
2. **Создайте ветку:**

   ```bash
   git checkout -b feature/короткое-название
   # или
   git checkout -b fix/что-чиним
   ```

3. **Внесите изменения.** Старайтесь сохранять минимальный diff и следовать вайбу продукта.
4. **Проверьте локально:**

   ```bash
   npm ci
   npx tsc --noEmit
   npm run build
   ```

5. **Откройте Pull Request** в `main` с понятным описанием.

---

## Ветки и CI

- Избегайте прямых пушей в `main` с продакшн-сервера.
- CI запускается на push в `main`/`develop` и на PR в `main`: [`.github/workflows/ci.yml`](./.github/workflows/ci.yml).
- На GitHub рекомендуется включить branch protection для `main` с обязательными проверками **TypeScript Check** и **Build**.

---

## Сообщения коммитов

Используйте [Conventional Commits](https://www.conventionalcommits.org/):

```text
feat(feed): add video card preview
fix(auth): handle cookie race on login
docs(readme): update quick start
```

Не оставляйте коммиты от `root@hostname` и не добавляйте мета-хвосты вроде `Made-with: Cursor`.

---

## Стиль кода

- **TypeScript строго.** Избегайте `any`.
- **Tailwind** для стилей, **CSS variables** для темы.
- **Компоненты — функциональные.** Server Components по умолчанию, `'use client'` только при необходимости.
- **Не размножайте мапперы** API → UI без нужды. Если добавляете поле в `Prompt`, обновите `src/types/index.ts` и все связанные mapper'ы.

---

## Согласование с API

Фронтенд зависит от `magikbook-api`. Новые эндпоинты, поля или авторизационные flow сначала обсудите в контексте API-репозитория.

---

## Definition of Done

- [ ] `npx tsc --noEmit` проходит без ошибок.
- [ ] `npm run build` собирается.
- [ ] Ручной smoke-тест пройден: главная, лента, авторизация, защищённый маршрут.
- [ ] Документация обновлена, если менялись инструкции или архитектура.
- [ ] Секреты не попали в коммит.

---

## Контакты

Вопросы и идеи — через [issues](../../issues). Для крупных изменений лучше сначала открыть обсуждение.
