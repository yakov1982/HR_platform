# HR Platform

Платформа для поиска персонала — клиент-серверный HR-сервис с управлением вакансиями, кандидатами и заявками.

## Анализ существующих систем

При разработке учтены практики систем:
- **Greenhouse** — pipeline, этапы отбора
- **Workable** — вакансии, кандидаты, поиск
- **Lever** — полный цикл рекрутинга
- **Personio** — HR + рекрутинг
- **BambooHR** — база сотрудников

## Структура проекта

```
├── backend/          # FastAPI REST API
├── frontend/         # React SPA
├── docs/             # Документация
└── README.md
```

## Запуск

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0
```

API: http://localhost:8000  
Документация: http://localhost:8000/api/docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Приложение: http://localhost:5173

## Функции

- **Вакансии** — создание, редактирование, статусы
- **Кандидаты** — база резюме, поиск по имени/email
- **Заявки** — связь кандидат↔вакансия, pipeline (Новый → Скрининг → Интервью → Оффер → Найм)
- **Дашборд** — статистика по вакансиям, кандидатам, заявкам
- **Аутентификация** — регистрация, вход, JWT
