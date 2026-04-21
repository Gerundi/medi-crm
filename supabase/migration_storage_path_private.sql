-- Приватный bucket + storage_path вместо image_url + SELECT только для authenticated.
-- Выполните в SQL Editor после бэкапа.

-- ---------------------------------------------------------------------------
-- 1. Колонка storage_path и перенос из image_url (публичный URL Supabase)
-- ---------------------------------------------------------------------------
alter table public.patient_images add column if not exists storage_path text;

update public.patient_images
set storage_path = nullif(
  trim(split_part(split_part(image_url, '/patient-images/', 2), '?', 1)),
  ''
)
where storage_path is null
  and image_url is not null
  and image_url like '%/patient-images/%';

-- Строки без распознанного пути: удалите вручную или допишите storage_path, затем повторите шаги ниже.
delete from public.patient_images
where storage_path is null or storage_path = '';

alter table public.patient_images drop column if exists image_url;
alter table public.patient_images alter column storage_path set not null;

-- ---------------------------------------------------------------------------
-- 2. Приватный bucket
-- ---------------------------------------------------------------------------
update storage.buckets set public = false where id = 'patient-images';

-- ---------------------------------------------------------------------------
-- 3. Чтение объектов только с JWT (signed URL выдаётся от имени пользователя)
-- ---------------------------------------------------------------------------
drop policy if exists "patient_images_select" on storage.objects;
create policy "patient_images_select"
on storage.objects for select to authenticated
using (bucket_id = 'patient-images');
