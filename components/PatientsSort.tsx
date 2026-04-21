"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

import { PATIENT_SORT_LABELS, type PatientListSort } from "@/lib/patient-sort";

export function PatientsSort({ current }: { current: PatientListSort }) {
  const router = useRouter();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  const options = Object.entries(PATIENT_SORT_LABELS) as [PatientListSort, string][];

  return (
    <div className="flex w-full flex-col gap-1.5 lg:min-w-[200px]">
      <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">Сортировка</span>
      <select
        value={current}
        disabled={pending}
        onChange={(e) => {
          const sort = e.target.value as PatientListSort;
          const sp = new URLSearchParams(params.toString());
          if (sort === "name_asc") sp.delete("sort");
          else sp.set("sort", sort);
          startTransition(() => {
            const qs = sp.toString();
            router.push(qs ? `/patients?${qs}` : "/patients");
          });
        }}
        className="h-12 min-h-[48px] w-full cursor-pointer rounded-2xl border-0 bg-slate-50/90 px-4 text-sm font-medium text-slate-800 shadow-inner shadow-slate-200/40 ring-1 ring-slate-200/70 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/25 disabled:opacity-50"
      >
        {options.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}
