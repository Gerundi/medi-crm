-- Плазмотерапия в карточке пациента.
-- Выполните в SQL Editor для существующей базы.

alter table public.patients add column if not exists plasma_transplant_date date;
alter table public.patients add column if not exists plasma_course_active boolean not null default false;
alter table public.patients add column if not exists plasma_first_session_date date;
alter table public.patients add column if not exists plasma_next_session_date date;
alter table public.patients add column if not exists plasma_sessions_done integer not null default 0;
alter table public.patients add column if not exists plasma_last_session_date date;

update public.patients
set plasma_sessions_done = 0
where plasma_sessions_done is null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'patients_plasma_sessions_done_check'
      and conrelid = 'public.patients'::regclass
  ) then
    alter table public.patients
      add constraint patients_plasma_sessions_done_check
      check (plasma_sessions_done >= 0 and plasma_sessions_done <= 12);
  end if;
end
$$;
