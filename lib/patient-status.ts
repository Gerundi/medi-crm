import type { PatientStatus } from "@/types/patient";

export const PATIENT_STATUS_VALUES: PatientStatus[] = ["active", "inactive", "in_progress"];

export const PATIENT_STATUS_LABELS: Record<PatientStatus, string> = {
  active: "Активный",
  inactive: "Не активный",
  in_progress: "В обработке",
};

export function parsePatientStatus(raw: unknown): PatientStatus {
  const s = String(raw ?? "active").trim();
  if (s === "inactive" || s === "in_progress" || s === "active") return s;
  return "active";
}

/** Мягкие бейджи без жёсткой рамки (премиальный медицинский UI) */
export function statusBadgeClass(status: PatientStatus): string {
  switch (status) {
    case "active":
      return "bg-emerald-50 text-emerald-800";
    case "inactive":
      return "bg-slate-100 text-slate-600";
    case "in_progress":
      return "bg-amber-50 text-amber-900";
    default:
      return "bg-slate-100 text-slate-600";
  }
}
