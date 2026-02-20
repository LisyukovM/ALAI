# AI Agent Logistic

Chat-first веб-приложение для локального анализа Excel-файлов логистики (без внешних API и без отправки данных на сервер).

## Стек
- Next.js (App Router), TypeScript, React, TailwindCSS
- UI: shadcn-like primitives (`Button`, `Card`) + `lucide-react`
- Графики: Recharts
- Excel: SheetJS (`xlsx`)
- Unit tests: Vitest

## Запуск
```bash
npm install
npm run dev
```
Открыть `http://localhost:3000`.

## Как загрузить файл
1. На главной странице (`/`) в чате нажмите выбор файла.
2. Загрузите Excel с листами:
   - `DB`
   - `Данные`
   - `Списания` (placeholder)
   - `Направления` (placeholder)
3. После загрузки агент перейдет в статус `ready`.

## Навигация
- `/` — Agent Chat + Context Panel
- `/dashboard` — быстрый KPI/тренд режим
- `/routes` — фокус на маршруты
- `/directions` — фокус на направления
- `/control` — контроль рейсов + scoring
- `/about` — формулы и источники

## Skills агента
- `skill_last_kpi`
- `skill_week_trend`
- `skill_top_routes`
- `skill_top_directions`
- `skill_control_routes`
- `skill_drilldown_route`

## Примечания
- Все вычисления выполняются в браузере.
- Данные не сохраняются на сервере.
- Никаких моков: только расчет из загруженного Excel.
