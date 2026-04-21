"use client";

import { useCallback, useState } from "react";

import { digitsToDdMmYyyyDisplay, isoToDdMmYyyy, toDdMmYyyyDigits } from "@/utils/date";

type Props = {
  id: string;
  name: string;
  /** Значение из БД (YYYY-MM-DD) */
  defaultIso?: string | null;
  placeholder?: string;
  autoComplete?: string;
};

export function DdMmYyyyInput({ id, name, defaultIso, placeholder = "ДД.ММ.ГГГГ", autoComplete }: Props) {
  const [value, setValue] = useState(() => isoToDdMmYyyy(defaultIso ?? null));

  const applyDigits = useCallback((raw: string) => {
    const digits = toDdMmYyyyDigits(raw);
    setValue(digitsToDdMmYyyyDisplay(digits));
  }, []);

  return (
    <input
      id={id}
      name={name}
      type="text"
      inputMode="numeric"
      autoComplete={autoComplete}
      value={value}
      onChange={(e) => applyDigits(e.target.value)}
      onPaste={(e) => {
        e.preventDefault();
        const t = e.clipboardData.getData("text") ?? "";
        applyDigits(t);
      }}
      placeholder={placeholder}
      maxLength={10}
      className="mt-1.5 w-full rounded-xl border border-line bg-white px-3 py-2.5 font-mono text-[15px] tabular-nums text-ink shadow-sm transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
    />
  );
}
