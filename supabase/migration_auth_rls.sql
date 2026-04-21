-- После включения Supabase Auth: доступ к данным только у role authenticated.
-- Выполните в SQL Editor (один раз на существующий проект).

drop policy if exists "mvp_patients_all" on public.patients;
drop policy if exists "crm_patients_staff" on public.patients;
create policy "crm_patients_staff"
on public.patients
for all
to authenticated
using (true)
with check (true);

drop policy if exists "mvp_patient_images_all" on public.patient_images;
drop policy if exists "crm_patient_images_staff" on public.patient_images;
create policy "crm_patient_images_staff"
on public.patient_images
for all
to authenticated
using (true)
with check (true);

drop policy if exists "patient_images_insert" on storage.objects;
create policy "patient_images_insert"
on storage.objects for insert to authenticated
with check (bucket_id = 'patient-images');

drop policy if exists "patient_images_update" on storage.objects;
create policy "patient_images_update"
on storage.objects for update to authenticated
using (bucket_id = 'patient-images')
with check (bucket_id = 'patient-images');

drop policy if exists "patient_images_delete" on storage.objects;
create policy "patient_images_delete"
on storage.objects for delete to authenticated
using (bucket_id = 'patient-images');

drop policy if exists "patient_images_select" on storage.objects;
create policy "patient_images_select"
on storage.objects for select to authenticated
using (bucket_id = 'patient-images');

update storage.buckets set public = false where id = 'patient-images';
