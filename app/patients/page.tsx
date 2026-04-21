import { Suspense } from "react";

import { EmptyState } from "@/components/EmptyState";
import { LongAbsenceWarning } from "@/components/LongAbsenceWarning";
import { PatientMobileCard } from "@/components/PatientMobileCard";
import { PatientStatusBadge } from "@/components/PatientStatusBadge";
import { PatientTablePhone, PatientTableRow } from "@/components/PatientTableRow";
import { PatientsSearch } from "@/components/PatientsSearch";
import { PatientsSort } from "@/components/PatientsSort";
import { showLongAbsenceWarning } from "@/lib/patient-absence";
import { parsePatientListSort } from "@/lib/patient-sort";
import { PatientListStats } from "@/components/PatientListStats";
import { getPatientStats, listPatients } from "@/lib/patients";
import { cellDate } from "@/utils/patient-display";

type PageProps = {
  searchParams: Promise<{ q?: string; sort?: string }>;
};

export default async function PatientsPage({ searchParams }: PageProps) {
  const { q, sort: sortRaw } = await searchParams;
  const sort = parsePatientListSort(sortRaw);
  const [patients, stats] = await Promise.all([listPatients(q, sort), getPatientStats()]);

  return (
    <div className="space-y-10">
      <header className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-x-8 sm:gap-y-0">
        <div className="max-w-xl space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-[2rem] sm:leading-tight">Пациенты</h1>
          <p className="text-sm leading-relaxed text-slate-500">Список, поиск по имени и сортировка</p>
        </div>
        <div className="sm:justify-self-end">
          <PatientListStats stats={stats} />
        </div>
      </header>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200/60 bg-white/90 p-4 shadow-sm">
            <div className="h-12 animate-pulse rounded-2xl bg-slate-100" aria-hidden />
          </div>
        }
      >
        <div className="rounded-2xl border border-slate-200/50 bg-white/90 p-3 shadow-md shadow-slate-200/30 ring-1 ring-slate-100/80 sm:p-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
            <div className="min-w-0 flex-1">
              <PatientsSearch initial={q ?? ""} />
            </div>
            <div className="shrink-0 lg:w-56 lg:max-w-[14rem]">
              <PatientsSort current={sort} />
            </div>
          </div>
        </div>
      </Suspense>

      {patients.length === 0 ? (
        <EmptyState
          title={q ? "Никого не нашли" : "Пациентов пока нет"}
          description={
            q
              ? "Попробуйте изменить запрос или сбросить поиск."
              : "Добавьте пациента через кнопку «Добавить пациента» в верхней панели."
          }
        />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200/50 bg-white shadow-lg shadow-slate-200/40 ring-1 ring-slate-100/90 md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/95">
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">ФИО</th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">Телефон</th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">Дата рождения</th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">Последний приём</th>
                    <th className="px-5 py-3.5 text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                      Статус
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map((p) => (
                    <PatientTableRow key={p.id} patientId={p.id}>
                      <td className="px-5 py-4 align-middle">
                        <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-slate-900">
                          {showLongAbsenceWarning(p) ? <LongAbsenceWarning /> : null}
                          <span className="truncate">{p.full_name}</span>
                        </span>
                      </td>
                      <td className="px-5 py-4 align-middle">
                        {p.phone ? <PatientTablePhone phone={p.phone} /> : <span className="text-slate-400">Не указано</span>}
                      </td>
                      <td className="px-5 py-4 align-middle text-slate-500">{cellDate(p.birth_date)}</td>
                      <td className="px-5 py-4 align-middle text-slate-500">{cellDate(p.last_visit_date)}</td>
                      <td className="px-5 py-4 text-center align-middle">
                        <PatientStatusBadge status={p.status} />
                      </td>
                    </PatientTableRow>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <ul className="space-y-4 md:hidden">
            {patients.map((p) => (
              <li key={p.id}>
                <PatientMobileCard patient={p} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
