# Архитектура MVP

## Слои
- **Frontend (Next.js)** — личный кабинет, формы, вызовы API
- **Backend (NestJS)** — auth, users, resumes, vacancies, ai, interview-prep, payments
- **DB (PostgreSQL + Prisma)** — хранение пользователей, резюме, вакансий, планов
- **Redis/BullMQ** — очередь для AI/export/search задач (интеграция подготовлена)
- **Storage** — локально на старте / MinIO/S3 в проде

## Принципы
- Модульный монолит
- DTO + валидация
- JWT auth
- Абстракции провайдеров (AI / вакансии / платежи)
- Логирование и расширяемость

## Очереди (план)
- `resume_parse_queue`
- `ai_resume_generation_queue`
- `interview_prep_queue`
- `vacancy_search_queue`
- `export_queue`
- `email_queue`
