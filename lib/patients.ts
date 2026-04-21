import { createClient } from "@/lib/supabase/server";
import { parsePatientStatus } from "@/lib/patient-status";
import type { PatientListSort } from "@/lib/patient-sort";
import type { Patient, PatientImage } from "@/types/patient";

function coercePatient(row: Record<string, unknown>): Patient {
  const p = row as unknown as Patient;
  return {
    ...p,
    status: parsePatientStatus(row.status),
    notes: p.notes == null || p.notes === "" ? null : String(p.notes),
  };
}

const patientSelect = "*";

export async function listPatients(search?: string, sort: PatientListSort = "name_asc"): Promise<Patient[]> {
  const supabase = await createClient();
  let q = supabase.from("patients").select(patientSelect);

  const term = search?.trim();
  if (term) {
    q = q.ilike("full_name", `%${term}%`);
  }

  switch (sort) {
    case "name_desc":
      q = q.order("full_name", { ascending: false }).order("id", { ascending: false });
      break;
    case "birth_asc":
      q = q
        .order("birth_date", { ascending: true, nullsFirst: false })
        .order("full_name", { ascending: true });
      break;
    case "birth_desc":
      q = q
        .order("birth_date", { ascending: false, nullsFirst: false })
        .order("full_name", { ascending: true });
      break;
    case "visit_asc":
      q = q
        .order("last_visit_date", { ascending: true, nullsFirst: false })
        .order("full_name", { ascending: true });
      break;
    case "visit_desc":
      q = q
        .order("last_visit_date", { ascending: false, nullsFirst: false })
        .order("full_name", { ascending: true });
      break;
    case "name_asc":
    default:
      q = q.order("full_name", { ascending: true }).order("id", { ascending: true });
      break;
  }

  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => coercePatient(row as Record<string, unknown>));
}

export async function getPatientById(id: string): Promise<Patient | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("patients").select(patientSelect).eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  return coercePatient(data as Record<string, unknown>);
}

export async function listPatientImages(patientId: string): Promise<PatientImage[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("patient_images")
    .select("*")
    .eq("patient_id", patientId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as PatientImage[];
}

export type PatientStats = {
  total: number;
  active: number;
  inactive: number;
  in_progress: number;
};

/** Сводка по всем пациентам (для шапки списка), без учёта поиска */
export async function getPatientStats(): Promise<PatientStats> {
  const supabase = await createClient();
  const [all, active, inactive, inProgress] = await Promise.all([
    supabase.from("patients").select("*", { count: "exact", head: true }),
    supabase.from("patients").select("*", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("patients").select("*", { count: "exact", head: true }).eq("status", "inactive"),
    supabase.from("patients").select("*", { count: "exact", head: true }).eq("status", "in_progress"),
  ]);

  if (all.error) throw new Error(all.error.message);
  if (active.error) throw new Error(active.error.message);
  if (inactive.error) throw new Error(inactive.error.message);
  if (inProgress.error) throw new Error(inProgress.error.message);

  return {
    total: all.count ?? 0,
    active: active.count ?? 0,
    inactive: inactive.count ?? 0,
    in_progress: inProgress.count ?? 0,
  };
}

/** Все пациенты (для страницы дней рождения) — при росте данных вынести в SQL */
export async function listAllPatientsForBirthdays(): Promise<Patient[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("patients")
    .select(patientSelect)
    .not("birth_date", "is", null)
    .order("full_name", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => coercePatient(row as Record<string, unknown>));
}
