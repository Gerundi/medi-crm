export type PatientListSort = "name_asc" | "name_desc" | "birth_asc" | "birth_desc" | "visit_asc" | "visit_desc";

const ALLOWED: PatientListSort[] = ["name_asc", "name_desc", "birth_asc", "birth_desc", "visit_asc", "visit_desc"];

export function parsePatientListSort(raw: string | undefined): PatientListSort {
  if (raw && ALLOWED.includes(raw as PatientListSort)) return raw as PatientListSort;
  return "name_asc";
}

export const PATIENT_SORT_LABELS: Record<PatientListSort, string> = {
  name_asc: "А → Я",
  name_desc: "Я → А",
  birth_asc: "Дата рождения (раньше)",
  birth_desc: "Дата рождения (позже)",
  visit_asc: "Приём (раньше)",
  visit_desc: "Приём (позже)",
};
