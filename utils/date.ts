/** Форматирование ISO date (YYYY-MM-DD) без сдвига часового пояса */
export function formatDateRu(iso: string | null | undefined): string {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return "—";
  return new Date(y, m - 1, d).toLocaleDateString("ru-RU");
}

function isValidYmd(y: number, m: number, d: number): boolean {
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1 || y > 9999) return false;
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

/** ISO → строка для поля ввода ДД.ММ.ГГГГ */
export function isoToDdMmYyyy(iso: string | null | undefined): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const [y, mo, d] = iso.split("-");
  return `${d}.${mo}.${y}`;
}

/** Только цифры (до 8) → ДД.ММ.ГГГГ с точками по мере ввода */
export function digitsToDdMmYyyyDisplay(digitsRaw: string): string {
  const x = digitsRaw.replace(/\D/g, "").slice(0, 8);
  if (x.length === 0) return "";
  if (x.length <= 2) return x;
  if (x.length <= 4) return `${x.slice(0, 2)}.${x.slice(2)}`;
  return `${x.slice(0, 2)}.${x.slice(2, 4)}.${x.slice(4)}`;
}

/**
 * Строго ДД.ММ.ГГГГ → YYYY-MM-DD для Postgres.
 * Пустая строка → null.
 */
/** Нормализует ввод/вставку: ISO или уже ДД.ММ.ГГГГ → только цифры ДДММГГГГ для маски */
export function toDdMmYyyyDigits(raw: string): string {
  const t = raw.trim();
  if (!t) return "";
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
  if (iso) {
    const y = iso[1];
    const mo = iso[2];
    const d = iso[3];
    return `${d}${mo}${y}`.replace(/\D/g, "").slice(0, 8);
  }
  return t.replace(/\D/g, "").slice(0, 8);
}

export function parseDdMmYyyyToIso(raw: string): string | null {
  const t = raw.trim();
  if (!t) return null;
  const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(t);
  if (!m) return null;
  const d = Number(m[1]);
  const mo = Number(m[2]);
  const y = Number(m[3]);
  if (!isValidYmd(y, mo, d)) return null;
  return `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function addMonthsToIso(iso: string, months: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d || !Number.isInteger(months)) return iso;

  const monthIndex = m - 1 + months;
  const targetYear = y + Math.floor(monthIndex / 12);
  const targetMonth = ((monthIndex % 12) + 12) % 12;
  const maxDay = new Date(targetYear, targetMonth + 1, 0).getDate();
  const targetDay = Math.min(d, maxDay);

  return `${targetYear}-${String(targetMonth + 1).padStart(2, "0")}-${String(targetDay).padStart(2, "0")}`;
}
