# Checklist по ТЗ (стартовая реализация)

## Уже подготовлено в репозитории
- [x] Monorepo структура
- [x] Frontend каркас (Next.js)
- [x] Backend каркас (NestJS)
- [x] PostgreSQL + Prisma schema
- [x] Redis/BullMQ infra (заготовка)
- [x] Auth register/login (JWT)
- [x] Профиль пользователя (GET/PATCH)
- [x] Загрузка файлов (local storage MVP)
- [x] Вкладка 1 API (AI resume generation — mock provider)
- [x] Вкладка 2 API (vacancy search — mock provider + scoring)
- [x] Вкладка 3 API (interview prep generation)
- [x] Вкладка 4 UI заготовка
- [x] Payments/billing skeleton + webhook endpoint
- [x] Docker Compose + env examples + seed
- [x] CI workflow

## Следующие шаги (перед реальным запуском)
- [ ] Google OAuth passport strategy + callback
- [ ] Email verification / reset tokens + email queue
- [ ] Resume parser для PDF/DOCX (structured JSON)
- [ ] PDF/DOCX export templates (2 стиля: classic/modern)
- [ ] Реальный AI provider + schema validation + token/cost tracking
- [ ] Реальные vacancy providers (legal APIs)
- [ ] Saved vacancies UI + statuses + filters
- [ ] Storage abstraction for S3/MinIO
- [ ] Stripe/YooKassa checkout + webhook signature validation
- [ ] Rate limiting, audit logging improvements, CSRF/XSS hardening
- [ ] Unit/integration/e2e tests
- [ ] Sentry + PostHog/GA4 + staging/prod deploy
