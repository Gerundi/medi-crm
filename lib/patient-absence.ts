import type { Patient } from "@/types/patient";

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

/** Полных календарных дней от даты последнего приёма до сегодня (0 = сегодня был приём) */
export function daysSinceLastVisit(lastVisitIso: string, from: Date = new Date()): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(lastVisitIso.trim());
  if (!m) return -1;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const last = startOfDay(new Date(y, mo - 1, d));
  const today = startOfDay(from);
  return Math.round((today.getTime() - last.getTime()) / 86400000);
}

/** Активный + последний приём > 90 дней назад */
export function showLongAbsenceWarning(patient: Patient, from: Date = new Date()): boolean {
  if (patient.status !== "active") return false;
  if (!patient.last_visit_date) return false;
  const days = daysSinceLastVisit(patient.last_visit_date, from);
  if (days < 0) return false;
  return days > 90;
}
