# Medi CRM

Внутренняя CRM для клиники (MVP): пациенты, фото «до/после» в Supabase Storage, страница ближайших дней рождения.

## Стек

- Next.js 15 (App Router), TypeScript, Tailwind CSS
- Supabase: PostgreSQL + Storage

## Быстрый запуск

### 1. Supabase

1. Создайте проект на [supabase.com](https://supabase.com).
2. В **SQL Editor** выполните скрипт `supabase/schema.sql` (таблицы, триггер `updated_at`, RLS для MVP, bucket `patient-images`, политики Storage). Если база уже была создана раньше без полей статуса и комментария, дополнительно один раз выполните `supabase/migration_status_notes.sql`.
3. В **Project Settings → API** скопируйте **Project URL** и **anon public** ключ.

### 2. Переменные окружения

Создайте файл `.env.local` в корне проекта (шаблон — `.env.example`):

```env
NEXT_PUBLIC_SUPABASE_URL=https://ВАШ_ПРОЕКТ.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=ВАШ_ANON_КЛЮЧ
```

Ключи также можно подсмотреть в Supabase: **Settings → API**.

### 3. Установка и dev-сервер

```bash
npm install
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000) — откроется список пациентов (`/patients`).

### 4. Сборка

```bash
npm run build
npm start
```

## Важно про безопасность (MVP)

- Авторизация **не** реализована: в SQL включены открытые политики RLS для ролей `anon` и `authenticated`, чтобы приложение работало только с **anon-ключом**.
- Используйте этот режим **только во внутренней сети** или на защищённом хостинге. Перед выходом в публичный интернет добавьте Supabase Auth и сузьте политики RLS и Storage.

## Структура проекта

- `app/` — маршруты, layout, server actions (`app/actions/`)
- `components/` — UI-компоненты
- `lib/` — Supabase-клиенты и запросы к данным
- `types/` — типы TypeScript
- `utils/` — даты, ссылки
- `supabase/schema.sql` — готовый SQL для БД и Storage

## Хранение фото

- Bucket: **`patient-images`** (публичное чтение в MVP).
- Путь файла: `{patient_id}/before|after/{uuid}.{расширение}`.
- В таблице `patient_images` хранится публичный URL (`image_url`).
