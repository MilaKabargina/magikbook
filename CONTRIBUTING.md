# Участие в разработке (magikbook)

## Ветки и pull request

1. **Избегайте постоянных прямых пушей в `main` с продакшн-сервера** без PR, если команда договорилась о ревью. Рекомендуемый поток:
   - ветка от `main`: `feature/...` или `fix/...`;
   - push и **Pull Request в `main`**;
   - дождаться **зелёного CI** (TypeScript + build Next.js);
   - merge после проверки.

2. **CI:** [`.github/workflows/ci.yml`](.github/workflows/ci.yml) — на push в `main`/`develop` и на PR в `main`.

3. **Branch protection на GitHub** для `main`: включите *Require status checks to pass before merging* и выберите job’ы **TypeScript Check** и **Build**.

---

## Git: автор коммитов и сообщения

Не оставляйте коммиты от `root@hostname` и не засоряйте историю приписками **Made-with: Cursor**.

```bash
git config --global user.name "Ваше Имя"
git config --global user.email "your@email.com"
```

Уберите хвост `Made-with: Cursor` из текста коммита вручную или отключите опцию в **Cursor Settings** (раздел Git / коммиты). При необходимости коммитьте через терминал с осмысленным сообщением.

---

## Локально до push

```bash
npm ci
npx tsc --noEmit
npm run build
```

Должно совпадать с тем, что выполняет CI.

---

## Связь с API

Согласование релизов и env — см. репозиторий **magikbook-api**, файл `CONTRIBUTING.md`.
