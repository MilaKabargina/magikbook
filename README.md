# MagikBook Frontend

Next.js 15 приложение для платформы AI промптов. Интерфейс для генерации, просмотра и управления промптами.

**Продакшен:** чеклист env, миграции, SMTP и смоук-тесты — [docs/PRODUCTION.md](docs/PRODUCTION.md).

## Стек

- **Next.js 15** (App Router, Server Components)
- **TypeScript**
- **Tailwind CSS** + shadcn/ui
- **Lucide React** (иконки)

## Архитектура запросов

### SSR (Server-Side Rendering)
```
Next.js Server Component
    ↓
fetch(BACKEND_URL/api/...)  ← http://magikbook-api:8000 (Docker internal)
    ↓
FastAPI (внутри Docker)
```

Используем `process.env.BACKEND_URL` (не `NEXT_PUBLIC_API_URL`) для SSR запросов.

### Client-Side
```
Браузер
    ↓
fetch(/api/...)  ← относительный путь
    ↓
Next.js Rewrite → FastAPI
```

Все клиентские запросы идут через Next.js rewrites на относительных путях `/api/*`.

## Переменные окружения

```bash
# Для SSR (server-side) - Docker internal hostname
BACKEND_URL=http://magikbook-api:8000

# Для клиента - пустая строка, запросы идут через rewrite
NEXT_PUBLIC_API_URL=""
```

Важно: `NEXT_PUBLIC_*` переменные встраиваются в JS бандл при билде. Никогда не указывайте там Docker hostname (`magikbook-api`) - браузер не сможет его разрешить.

## Docker

```dockerfile
FROM node:20-slim
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "start"]
```

## Разработка

```bash
# Установка
npm install

# Dev server (port 3000)
npm run dev

# Production build
npm run build
npm start
```

## Структура

```
src/
├── app/                    # Next.js App Router
│   ├── page.tsx           # Главная (SSR)
│   ├── cabinet/           # Личный кабинет
│   ├── prompt/[id]/       # Карточка промпта
│   ├── category/[slug]/   # Категория
│   └── api/               # API Routes (proxies)
├── components/            # React компоненты
│   ├── Header.tsx        # Шапка с авторизацией
│   ├── cabinet/          # Компоненты кабинета
│   └── ui/               # shadcn/ui компоненты
├── lib/                   # Утилиты
│   ├── auth.ts           # Auth helpers
│   ├── images.ts         # Image URL helpers
│   └── categories.ts     # Category definitions
└── types/                 # TypeScript types
```

## API Routes (Next.js)

Все `/api/*` запросы проксируются на бэкенд через `next.config.js`:

```js
// next.config.js
async rewrites() {
  return [
    {
      source: '/api/:path*',
      destination: `${backendUrl}/api/:path*`,
    },
    {
      source: '/uploads/:path*',
      destination: `${backendUrl}/uploads/:path*`,
    },
  ];
}
```

## Production

### Nginx конфигурация

```nginx
server {
    server_name magikbook.ru;
    
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    listen 443 ssl;
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
}

# API на поддомене (опционально)
server {
    server_name api.magikbook.ru;
    
    location / {
        proxy_pass http://127.0.0.1:8000;
    }
}
```

### Docker Compose

```yaml
services:
  magikbook-frontend:
    build: ./magikbook
    environment:
      - BACKEND_URL=http://magikbook-api:8000
      - NEXT_PUBLIC_API_URL=""
    ports:
      - "3000:3000"
  
  magikbook-api:
    build: ./magikbook-api
    environment:
      - FRONTEND_URL=https://magikbook.ru
    ports:
      - "8000:8000"
```

## Известные проблемы

### ERR_NAME_NOT_RESOLVED magikbook-api

**Причина:** `NEXT_PUBLIC_API_URL=http://magikbook-api:8000` в `.env`

**Решение:** 
```bash
# .env.local
NEXT_PUBLIC_API_URL=""
BACKEND_URL=http://magikbook-api:8000
```

### Картинки не загружаются

Проверьте rewrite в `next.config.js`:
```js
{
  source: '/uploads/:path*',
  destination: `${backendUrl}/uploads/:path*`,
}
```

## Лицензия

MIT
