-- Добавление статуса и комментария к уже существующей таблице patients
-- Выполните один раз в SQL Editor Supabase, если проект создан до этих полей.

alter table public.patients
  add column if not exists status text not null default 'active';

alter table public.patients
  add column if not exists notes text null;

alter table public.patients drop constraint if exists patients_status_check;

alter table public.patients
  add constraint patients_status_check check (status in ('active', 'inactive', 'in_progress'));

create index if not exists idx_patients_status on public.patients (status);
