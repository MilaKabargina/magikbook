# MagikBook: продакшен

Краткий чеклист перед выкладкой. Расширенный общий чеклист (включая бэкенд): репозиторий **magikbook-api**, файл `PRODUCTION_CHECKLIST.md`.

## 1. Переменные окружения

### magikbook-api (`.env` на сервере)

| Переменная | Обязательно | Примечание |
|------------|---------------|------------|
| `DATABASE_URL` | Да (прод) | PostgreSQL + `asyncpg`, не SQLite на общем хосте без бэкапа |
| `SECRET_KEY` | Да | Случайная строка ≥32 символов |
| `FRONTEND_URL` | Да | Публичный URL фронта, напр. `https://magikbook.ru` (CORS) |
| `ENVIRONMENT` | Рекомендуется | `production` — включает `Secure` у cookie сессии |
| `COOKIE_SECURE` | Опционально | `true`/`false` переопределяет авто-режим от `ENVIRONMENT` |
| `GOOGLE_API_KEY` | Для генерации | Пусто — API стартует, `/api/generate` вернёт 503 |
| `SMTP_USER`, `SMTP_PASSWORD` | Для email-OTP | Без них `send-otp` отвечает 503 |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_FROM` | Обычно да | См. `src/config.py` в API |
| `REDIS_URL` | Опционально | Rate limit битвы / OTP; без Redis лимиты не активны |

### magikbook (Next.js)

| Переменная | Обязательно | Примечание |
|------------|---------------|------------|
| `BACKEND_URL` | Да | Внутренний URL FastAPI для SSR и `rewrites` (Docker: `http://magikbook-api:8000`) |

См. также `.env.example` в корне фронта и в репозитории `magikbook-api`.

## 2. База данных

```bash
cd /path/to/magikbook-api
# при установленном проекте и alembic:
./scripts/upgrade_db.sh
# или: alembic upgrade head
```

Убедитесь, что каталог `UPLOAD_DIR` существует и доступен процессу API.

## 3. Проверка SMTP (send-otp)

С сервера, где крутится API (подставьте свой хост и путь):

```bash
curl -sS -X POST "https://YOUR_DOMAIN/api/auth/send-otp" \
  -H "Content-Type: application/json" \
  -d '{"email":"your@email.com"}'
```

Ожидается 200 и письмо с кодом (или осмысленная ошибка при неверных SMTP).

## 4. HTTPS

В проде сайт должен отдаваться по **HTTPS**, иначе при `ENVIRONMENT=production` флаг `Secure` на cookie не даст браузеру сохранить сессию.

## 5. Дымовой прогон

- Главная, лента, страница промпта.
- Вход: код на email → `/api/auth/me`.
- Битва: пара и голос.
- Генерация текста: только если задан `GOOGLE_API_KEY`.
