"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { listPatientStorageObjectPaths, removeStorageObjects } from "@/lib/storage";
import { parsePatientStatus } from "@/lib/patient-status";
import { normalizePhoneInput } from "@/lib/phone";
import { createClient } from "@/lib/supabase/server";
import { parseDdMmYyyyToIso } from "@/utils/date";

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
