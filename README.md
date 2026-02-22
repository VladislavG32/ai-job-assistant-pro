# AI Job Assistant Pro (MVP Starter)

Профессиональный стартовый **monorepo-шаблон** под твоё ТЗ:  
**Next.js + NestJS + PostgreSQL + Prisma + Redis/BullMQ + JWT + Google OAuth placeholders + S3-ready file storage abstraction + AI/payment modules skeleton**.

> Это не "пустышка". Здесь уже есть рабочий каркас, базовые API, Prisma schema, страницы frontend, Docker Compose и структура для дальнейшей разработки.

## Что уже сделано

- ✅ Monorepo (apps / packages)
- ✅ Frontend (Next.js App Router, Tailwind, базовые страницы)
- ✅ Backend (NestJS, модульная структура)
- ✅ Auth API (register/login/me, JWT)
- ✅ Профиль пользователя (GET/PATCH)
- ✅ Загрузка файлов (Multer, локальное хранилище на старте)
- ✅ Модули: resumes / vacancies / ai / interview-prep / payments (MVP skeleton)
- ✅ Prisma schema (основные сущности из ТЗ)
- ✅ Docker Compose (Postgres, Redis, MinIO)
- ✅ CI workflow (lint/typecheck/test/build)
- ✅ .env examples и README с шагами запуска

## Что нужно доделать перед продом

- Подключить реальный Google OAuth (client id/secret + callback)
- Подключить реальный AI provider (OpenAI / Anthropic / др.)
- Реализовать реальные adapters для вакансий API
- Сделать экспорт PDF/DOCX (шаблоны)
- Подключить платежный провайдер (Stripe/YooKassa) + webhooks
- Добавить очередь BullMQ для тяжелых AI/exports задач
- Тесты расширить до integration/e2e по критическим сценариям

---

## Шаг 2 (подключение реального AI provider: OpenAI)

После того как проект запустится на `mock`, можешь включить реальный AI:

1. Открой `apps/backend/.env`
2. Поставь:
   - `AI_PROVIDER=openai`
   - `OPENAI_API_KEY=твой_ключ`
   - при необходимости `OPENAI_MODEL=gpt-4.1-mini`
3. Перезапусти backend (`pnpm dev` или только backend-процесс)

### Быстрый тест AI endpoint (через Swagger пока не подключали, можно через Postman/Insomnia)

1. Сначала логин:
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"Demo12345!"}'
```

2. Скопируй `accessToken` и вызови генерацию:
```bash
curl -X POST http://localhost:4000/api/ai/resume/generate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "vacancyText":"Ищем Backend Developer с опытом NestJS, PostgreSQL, Redis, Docker...",
    "baseResumeText":"3 года опыта Node.js/NestJS, делал REST API, PostgreSQL, Docker...",
    "style":"modern"
  }'
```

Если ключ не указан, backend вернет понятную ошибку. Если `AI_PROVIDER=mock`, продолжит работать на заглушке.


## Быстрый запуск локально

### 1) Установи зависимости
```bash
pnpm install
```

### 2) Подними инфраструктуру
```bash
pnpm db:up
```

### 3) Подготовь env-файлы

- `apps/backend/.env` (скопируй из `apps/backend/.env.example`)
- `apps/frontend/.env.local` (скопируй из `apps/frontend/.env.example`)

### 4) Prisma generate + migrate + seed
```bash
pnpm backend:prisma:generate
pnpm backend:prisma:migrate
pnpm backend:seed
```

### 5) Запуск frontend + backend
```bash
pnpm dev
```

- Frontend: http://localhost:3000
- Backend: http://localhost:4000/api
- Health: http://localhost:4000/api/health

---

## Тестовый пользователь (после seed)

- Email: `demo@example.com`
- Password: `Demo12345!`

---

## Структура

- `apps/frontend` — UI (Next.js)
- `apps/backend` — API (NestJS)
- `packages/types` — общие типы
- `packages/ui` — общие UI компоненты
- `docs` — архитектурные заметки
- `infra` — доп. инфраструктура (если понадобится)

---

## Важные замечания

- Сейчас файловое хранилище по умолчанию — локальная папка `uploads/` (для удобства разработки).
- Структура S3/MinIO уже заложена через env-параметры — можно быстро переключить.
- AI / vacancy providers / payments сделаны через сервисы-обёртки и заглушки, чтобы не ломать архитектуру при подключении реальных интеграций.
