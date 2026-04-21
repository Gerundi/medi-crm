import { formatDateRu } from "@/utils/date";

/** Даты в таблице пациентов */
export function cellDate(iso: string | null | undefined): string {
  if (!iso) return "Нет данных";
  const v = formatDateRu(iso);
  return v === "—" ? "Нет данных" : v;
}

/** Подпись для пустых текстовых ячеек */
export function cellText(value: string | null | undefined): string {
  const t = value?.trim();
  return t ? t : "Не указано";
}
