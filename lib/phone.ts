/** Нормализация телефона: цифры и один ведущий + */
export function normalizePhoneInput(raw: string): string | null {
  const t = raw.trim();
  if (!t) return null;

  const hasPlus = t.startsWith("+");
  const digits = t.replace(/\D/g, "");
  if (!digits) return null;

  if (hasPlus) return `+${digits}`;
  return digits;
}
