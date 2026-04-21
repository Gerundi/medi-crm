import type { Patient } from "@/types/patient";

export type UpcomingBirthday = {
  patient: Patient;
  /** 0 = сегодня */
  daysUntil: number;
  /** Следующая дата дня рождения (календарная) */
  nextBirthday: Date;
};

function parseBirthDate(iso: string): { month: number; day: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { month, day };
}

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

/** День рождения в конкретном году (29.02 в невисокосный год → 28.02). */
function birthdayInCalendarYear(year: number, month: number, day: number): Date {
  let d = new Date(year, month - 1, day);
  if (d.getMonth() !== month - 1) {
    d = new Date(year, month, 0);
  }
  return startOfDay(d);
}

/**
 * Следующее календарное наступление MD относительно `from` (без года рождения).
 */
export function getNextBirthdayDate(
  birthDateIso: string,
  from: Date = new Date(),
): Date | null {
  const md = parseBirthDate(birthDateIso);
  if (!md) return null;

  const fromDay = startOfDay(from);
  const y = fromDay.getFullYear();
  let candidate = birthdayInCalendarYear(y, md.month, md.day);

  if (candidate < fromDay) {
    candidate = birthdayInCalendarYear(y + 1, md.month, md.day);
  }

  return candidate;
}

export function daysBetween(from: Date, to: Date): number {
  const a = startOfDay(from).getTime();
  const b = startOfDay(to).getTime();
  return Math.round((b - a) / 86400000);
}

/** Пациенты с днём рождения в ближайшие `windowDays` дней включительно, по возрастанию даты */
export function getUpcomingBirthdays(
  patients: Patient[],
  windowDays: number = 7,
  from: Date = new Date(),
): UpcomingBirthday[] {
  const fromDay = startOfDay(from);
  const items: UpcomingBirthday[] = [];

  for (const p of patients) {
    if (!p.birth_date) continue;
    const next = getNextBirthdayDate(p.birth_date, fromDay);
    if (!next) continue;
    const d = daysBetween(fromDay, next);
    if (d < 0 || d > windowDays) continue;
    items.push({ patient: p, daysUntil: d, nextBirthday: next });
  }

  items.sort((a, b) => a.daysUntil - b.daysUntil || a.nextBirthday.getTime() - b.nextBirthday.getTime());
  return items;
}
