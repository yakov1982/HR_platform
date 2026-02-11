# HR Platform - Архитектура системы

## Анализ существующих HR-систем

### Изученные системы:
- **Greenhouse** - ATS с pipeline, этапы отбора, интеграции
- **Workable** - Вакансии, кандидаты, AI-подбор
- **Lever** - Полный цикл подбора, CRM для рекрутинга
- **Personio** - HR + рекрутинг в одном
- **BambooHR** - База сотрудников, онбординг

### Ключевые функции (взятые за основу):
1. **Вакансии** - создание, публикация, статусы
2. **Кандидаты** - база резюме, контакты, навыки
3. **Заявки** - связь кандидат↔вакансия, pipeline stages
4. **Этапы отбора** - Новый → Скрининг → Интервью → Оффер → Найм
5. **Поиск и фильтры** - по навыкам, опыту, вакансиям
6. **Дашборд** - статистика, KPI
7. **Роли** - HR, рекрутер, менеджер

## Технологический стек

### Backend
- **FastAPI** - асинхронный API, OpenAPI документация
- **SQLAlchemy** - ORM, миграции
- **SQLite** (dev) / PostgreSQL (prod)
- **JWT** - аутентификация
- **Pydantic** - валидация данных

### Frontend
- **React 18** + TypeScript
- **Vite** - сборка
- **React Router** - маршрутизация
- **TanStack Query** - данные, кэш
- **Tailwind CSS** - стили

## API Endpoints

```
POST   /api/auth/login
POST   /api/auth/register
GET    /api/users/me

GET    /api/vacancies
POST   /api/vacancies
GET    /api/vacancies/{id}
PUT    /api/vacancies/{id}
DELETE /api/vacancies/{id}

GET    /api/candidates
POST   /api/candidates
GET    /api/candidates/{id}
PUT    /api/candidates/{id}
DELETE /api/candidates/{id}

GET    /api/applications
POST   /api/applications
GET    /api/applications/{id}
PUT    /api/applications/{id}  # смена stage

GET    /api/dashboard/stats
```

## Pipeline Stages

| Stage | Описание |
|-------|----------|
| new | Новая заявка |
| screening | Скрининг резюме |
| interview | Интервью |
| offer | Оффер |
| hired | Найм |
| rejected | Отказ |
