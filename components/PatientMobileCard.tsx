"use client";

import { useRouter } from "next/navigation";

import { LongAbsenceWarning } from "@/components/LongAbsenceWarning";
import { PatientStatusBadge } from "@/components/PatientStatusBadge";
import { PatientTablePhone } from "@/components/PatientTableRow";
import { showLongAbsenceWarning } from "@/lib/patient-absence";
import type { Patient } from "@/types/patient";
import { cellDate } from "@/utils/patient-display";

export function PatientMobileCard({ patient: p }: { patient: Patient }) {
  const router = useRouter();
  const longAbsence = showLongAbsenceWarning(p);

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => router.push(`/patients/${p.id}`)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          router.push(`/patients/${p.id}`);
        }
      }}
      className="cursor-pointer rounded-2xl border border-slate-200/60 bg-white p-5 shadow-md shadow-slate-200/25 ring-1 ring-slate-100/80 transition hover:border-teal-200/50 hover:shadow-lg hover:shadow-teal-900/[0.04] active:scale-[0.99]"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h2 className="text-base font-semibold leading-snug tracking-tight text-slate-900">
            <span className="inline-flex items-center gap-1">
              {longAbsence ? <LongAbsenceWarning /> : null}
              {p.full_name}
            </span>
          </h2>
          <PatientStatusBadge status={p.status} className="shrink-0" />
        </div>
        <div className="mt-4 space-y-3 text-sm">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400">Телефон</p>
            {p.phone ? (
              <div className="mt-1" onClick={(e) => e.stopPropagation()}>
                <PatientTablePhone phone={p.phone} />
              </div>
            ) : (
              <p className="mt-1 text-slate-400">Не указано</p>
            )}
          </div>
          <div className="rounded-xl bg-slate-50/80 px-3 py-2.5 ring-1 ring-slate-100/80">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400">Дата рождения</p>
            <p className="mt-1 text-[15px] font-semibold text-slate-800">{cellDate(p.birth_date)}</p>
          </div>
          <div className="rounded-xl bg-slate-50/80 px-3 py-2.5 ring-1 ring-slate-100/80">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400">Последний приём</p>
            <p className="mt-1 text-[15px] font-semibold text-slate-800">{cellDate(p.last_visit_date)}</p>
          </div>
        </div>
      </div>
    </article>
  );
}
