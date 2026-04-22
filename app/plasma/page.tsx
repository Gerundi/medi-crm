import Link from "next/link";

import { EmptyState } from "@/components/EmptyState";
import { listPlasmaPatients } from "@/lib/patients";
import { formatDateRu } from "@/utils/date";

function statusClass(status: "soon" | "overdue" | "active"): string {
  if (status === "overdue") return "bg-rose-100 text-rose-700 ring-rose-200";
  if (status === "soon") return "bg-amber-100 text-amber-700 ring-amber-200";
  return "bg-teal-100 text-teal-700 ring-teal-200";
}

export default async function PlasmaPage() {
  const items = await listPlasmaPatients();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Плазмотерапия</h1>
        <p className="mt-1 text-sm text-ink-muted">Сеансы скоро, просроченные и активные курсы</p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="Нет активных курсов плазмотерапии"
          description="В карточке пациента включите курс плазмотерапии и укажите даты сеансов."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/50 bg-white shadow-lg shadow-slate-200/40 ring-1 ring-slate-100/90">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/95">
                  <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">ФИО</th>
                  <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                    Дата пересадки
                  </th>
                  <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                    Последний сеанс
                  </th>
                  <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                    Следующий сеанс
                  </th>
                  <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                    Номер месяца курса
                  </th>
                  <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">Статус</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/60">
                    <td className="px-5 py-4 align-middle">
                      <Link href={`/patients/${item.id}`} className="font-semibold text-slate-900 hover:text-accent">
                        {item.full_name}
                      </Link>
                    </td>
                    <td className="px-5 py-4 align-middle text-slate-600">{formatDateRu(item.plasma_transplant_date)}</td>
                    <td className="px-5 py-4 align-middle text-slate-600">{formatDateRu(item.plasma_last_session_date)}</td>
                    <td className="px-5 py-4 align-middle text-slate-600">{formatDateRu(item.plasma_next_session_date)}</td>
                    <td className="px-5 py-4 align-middle text-slate-900">{item.month_number}-й месяц</td>
                    <td className="px-5 py-4 align-middle">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ${statusClass(item.status_key)}`}
                      >
                        {item.status_label}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
