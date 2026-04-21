-- Medi CRM — схема для Supabase (PostgreSQL + Storage)
-- Выполните в SQL Editor или через миграции CLI.

-- ---------------------------------------------------------------------------
-- Таблица пациентов
-- ---------------------------------------------------------------------------
create table if not exists public.patients (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text null,
  social_link text null,
  birth_date date null,
  last_visit_date date null,
  status text not null default 'active' check (status in ('active', 'inactive', 'in_progress')),
  notes text null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.patients is 'Пациенты клиники (MVP CRM)';

-- ---------------------------------------------------------------------------
-- Фотографии (метаданные; файлы в Storage)
-- ---------------------------------------------------------------------------
create table if not exists public.patient_images (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients (id) on delete cascade,
  type text not null check (type in ('before', 'after')),
  image_url text not null,
  created_at timestamptz not null default now()
);

comment on table public.patient_images is 'Ссылки на фото до/после в Supabase Storage';

-- ---------------------------------------------------------------------------
-- Индексы
-- ---------------------------------------------------------------------------
create index if not exists idx_patient_images_patient_id on public.patient_images (patient_id);
create index if not exists idx_patient_images_type on public.patient_images (patient_id, type);
create index if not exists idx_patients_full_name on public.patients (full_name);
create index if not exists idx_patients_birth_date on public.patients (birth_date) where birth_date is not null;
create index if not exists idx_patients_created_at on public.patients (created_at desc);
create index if not exists idx_patients_status on public.patients (status);

-- ---------------------------------------------------------------------------
-- updated_at для patients
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists patients_set_updated_at on public.patients;
create trigger patients_set_updated_at
before update on public.patients
for each row
execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS (MVP без авторизации — открытые политики для anon/authenticated)
-- ВАЖНО: перед публикацией в интернет включите Auth и сузьте политики.
-- ---------------------------------------------------------------------------
alter table public.patients enable row level security;
alter table public.patient_images enable row level security;

drop policy if exists "mvp_patients_all" on public.patients;
create policy "mvp_patients_all"
on public.patients
for all
to anon, authenticated
using (true)
with check (true);

drop policy if exists "mvp_patient_images_all" on public.patient_images;
create policy "mvp_patient_images_all"
on public.patient_images
for all
to anon, authenticated
using (true)
with check (true);

-- ---------------------------------------------------------------------------
-- Storage: bucket patient-images (публичное чтение для простого MVP)
-- Папки: {patient_id}/before/... и {patient_id}/after/...
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('patient-images', 'patient-images', true)
on conflict (id) do nothing;

drop policy if exists "patient_images_select" on storage.objects;
create policy "patient_images_select"
on storage.objects for select to public
using (bucket_id = 'patient-images');

drop policy if exists "patient_images_insert" on storage.objects;
create policy "patient_images_insert"
on storage.objects for insert to anon, authenticated
with check (bucket_id = 'patient-images');

drop policy if exists "patient_images_update" on storage.objects;
create policy "patient_images_update"
on storage.objects for update to anon, authenticated
using (bucket_id = 'patient-images')
with check (bucket_id = 'patient-images');

drop policy if exists "patient_images_delete" on storage.objects;
create policy "patient_images_delete"
on storage.objects for delete to anon, authenticated
using (bucket_id = 'patient-images');
