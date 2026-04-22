"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { listPatientStorageObjectPaths, removeStorageObjects } from "@/lib/storage";
import { parsePatientStatus } from "@/lib/patient-status";
import { normalizePhoneInput } from "@/lib/phone";
import { createClient } from "@/lib/supabase/server";
import { addMonthsToIso, parseDdMmYyyyToIso } from "@/utils/date";

function emptyToNull(s: string): string | null {
  const t = s.trim();
  return t ? t : null;
}

function parseDateField(raw: FormDataEntryValue | null): string | null {
  if (raw == null) return null;
  return parseDdMmYyyyToIso(String(raw));
}

export type PatientFormState = { error?: string; fieldErrors?: Record<string, string> };

export async function createPatient(
  _prev: PatientFormState,
  formData: FormData,
): Promise<PatientFormState> {
  const full_name = String(formData.get("full_name") ?? "").trim();
  if (!full_name) {
    return { error: "Заполните обязательные поля", fieldErrors: { full_name: "ФИО обязательно" } };
  }

  const phone = normalizePhoneInput(String(formData.get("phone") ?? ""));
  const social_link = emptyToNull(String(formData.get("social_link") ?? ""));
  const birthRaw = String(formData.get("birth_date") ?? "").trim();
  const visitRaw = String(formData.get("last_visit_date") ?? "").trim();
  const birth_date = parseDateField(formData.get("birth_date"));
  const last_visit_date = parseDateField(formData.get("last_visit_date"));
  if (birthRaw && birth_date === null) {
    return {
      error: "Проверьте дату рождения",
      fieldErrors: { birth_date: "Нужна полная дата ДД.ММ.ГГГГ (например 15.05.1990)" },
    };
  }
  if (visitRaw && last_visit_date === null) {
    return {
      error: "Проверьте дату последнего приёма",
      fieldErrors: { last_visit_date: "Нужна полная дата ДД.ММ.ГГГГ" },
    };
  }

  const status = parsePatientStatus(formData.get("status"));
  const notesRaw = String(formData.get("notes") ?? "").trim();
  const notes = notesRaw ? notesRaw.slice(0, 8000) : null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("patients")
    .insert({
      full_name,
      phone,
      social_link,
      birth_date,
      last_visit_date,
      status,
      notes,
    })
    .select("id")
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/patients");
  redirect(`/patients/${data.id}`);
}

export async function updatePatient(
  patientId: string,
  _prev: PatientFormState,
  formData: FormData,
): Promise<PatientFormState> {
  const full_name = String(formData.get("full_name") ?? "").trim();
  if (!full_name) {
    return { error: "Заполните обязательные поля", fieldErrors: { full_name: "ФИО обязательно" } };
  }

  const phone = normalizePhoneInput(String(formData.get("phone") ?? ""));
  const social_link = emptyToNull(String(formData.get("social_link") ?? ""));
  const birthRaw = String(formData.get("birth_date") ?? "").trim();
  const visitRaw = String(formData.get("last_visit_date") ?? "").trim();
  const birth_date = parseDateField(formData.get("birth_date"));
  const last_visit_date = parseDateField(formData.get("last_visit_date"));
  if (birthRaw && birth_date === null) {
    return {
      error: "Проверьте дату рождения",
      fieldErrors: { birth_date: "Нужна полная дата ДД.ММ.ГГГГ (например 15.05.1990)" },
    };
  }
  if (visitRaw && last_visit_date === null) {
    return {
      error: "Проверьте дату последнего приёма",
      fieldErrors: { last_visit_date: "Нужна полная дата ДД.ММ.ГГГГ" },
    };
  }

  const status = parsePatientStatus(formData.get("status"));
  const notesRaw = String(formData.get("notes") ?? "").trim();
  const notes = notesRaw ? notesRaw.slice(0, 8000) : null;

  const supabase = await createClient();
  const { error } = await supabase
    .from("patients")
    .update({
      full_name,
      phone,
      social_link,
      birth_date,
      last_visit_date,
      status,
      notes,
    })
    .eq("id", patientId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/patients");
  revalidatePath(`/patients/${patientId}`);
  revalidatePath("/birthdays");
  redirect(`/patients/${patientId}`);
}

export async function deletePatient(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "").trim();
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
    throw new Error("Некорректный идентификатор пациента");
  }

  const supabase = await createClient();
  const paths = await listPatientStorageObjectPaths(supabase, id);
  await removeStorageObjects(supabase, paths);

  const { error } = await supabase.from("patients").delete().eq("id", id);
  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/patients");
  revalidatePath("/birthdays");
  redirect("/patients");
}

/** Статус и комментарий с карточки пациента */
export async function updatePatientQuickFields(patientId: string, formData: FormData): Promise<string | null> {
  const status = parsePatientStatus(formData.get("status"));
  const notesRaw = String(formData.get("notes") ?? "").trim();
  const notes = notesRaw ? notesRaw.slice(0, 8000) : null;

  const supabase = await createClient();
  const { error } = await supabase.from("patients").update({ status, notes }).eq("id", patientId);

  if (error) return error.message;

  revalidatePath("/patients");
  revalidatePath(`/patients/${patientId}`);
  revalidatePath("/birthdays");
  return null;
}

/** Курс плазмотерапии в карточке пациента */
export async function updatePatientPlasmaTherapy(patientId: string, formData: FormData): Promise<string | null> {
  const transplantRaw = String(formData.get("plasma_transplant_date") ?? "").trim();
  const firstRaw = String(formData.get("plasma_first_session_date") ?? "").trim();
  const nextRaw = String(formData.get("plasma_next_session_date") ?? "").trim();
  const lastRaw = String(formData.get("plasma_last_session_date") ?? "").trim();

  const plasma_transplant_date = parseDateField(formData.get("plasma_transplant_date"));
  const plasma_first_session_date = parseDateField(formData.get("plasma_first_session_date"));
  const plasma_next_session_date = parseDateField(formData.get("plasma_next_session_date"));
  const plasma_last_session_date = parseDateField(formData.get("plasma_last_session_date"));

  if (transplantRaw && plasma_transplant_date === null) return "Проверьте дату операции";
  if (firstRaw && plasma_first_session_date === null) return "Проверьте дату первого сеанса";
  if (nextRaw && plasma_next_session_date === null) return "Проверьте дату следующего сеанса";
  if (lastRaw && plasma_last_session_date === null) return "Проверьте дату последнего сеанса";

  const plasma_course_active = String(formData.get("plasma_course_active") ?? "") === "on";

  const doneRaw = String(formData.get("plasma_sessions_done") ?? "").trim();
  const plasma_sessions_done = Number(doneRaw);
  if (!Number.isInteger(plasma_sessions_done) || plasma_sessions_done < 0 || plasma_sessions_done > 12) {
    return "Пройдено должно быть целым числом от 0 до 12";
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("patients")
    .update({
      plasma_transplant_date,
      plasma_course_active,
      plasma_first_session_date,
      plasma_next_session_date,
      plasma_sessions_done,
      plasma_last_session_date,
    })
    .eq("id", patientId);

  if (error) return error.message;

  revalidatePath("/patients");
  revalidatePath(`/patients/${patientId}`);
  return null;
}

/** Отметка очередного посещения по плазмотерапии */
export async function markPlasmaVisit(patientId: string): Promise<string | null> {
  const supabase = await createClient();
  const { data, error: fetchError } = await supabase
    .from("patients")
    .select(
      "id, plasma_course_active, plasma_sessions_done, plasma_first_session_date, plasma_next_session_date",
    )
    .eq("id", patientId)
    .maybeSingle();

  if (fetchError) return fetchError.message;
  if (!data) return "Пациент не найден";
  if (!data.plasma_course_active) return "Курс плазмотерапии не активен";

  const done = Number(data.plasma_sessions_done ?? 0);
  if (done >= 12) return "Курс уже завершен (12 из 12)";

  const todayIso = new Date().toISOString().slice(0, 10);
  const sessionDate = data.plasma_next_session_date ?? todayIso;
  const nextDone = done + 1;
  const finished = nextDone >= 12;

  const updatePayload = {
    plasma_sessions_done: nextDone,
    plasma_last_session_date: sessionDate,
    plasma_first_session_date: data.plasma_first_session_date ?? sessionDate,
    plasma_next_session_date: finished ? null : addMonthsToIso(sessionDate, 1),
    plasma_course_active: finished ? false : true,
  };

  const { error: updateError } = await supabase.from("patients").update(updatePayload).eq("id", patientId);
  if (updateError) return updateError.message;

  revalidatePath("/patients");
  revalidatePath(`/patients/${patientId}`);
  return null;
}
