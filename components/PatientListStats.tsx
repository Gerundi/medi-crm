import type { PatientStats } from "@/lib/patients";

export function PatientListStats({ stats }: { stats: PatientStats }) {
  const items = [
    { label: "Всего пациентов", value: stats.total, valueClass: "text-slate-900" },
    { label: "Активные", value: stats.active, valueClass: "text-emerald-700" },
    { label: "Неактивные", value: stats.inactive, valueClass: "text-slate-600" },
    { label: "В обработке", value: stats.in_progress, valueClass: "text-amber-700" },
  ];

  return (
    <div className="flex flex-wrap items-end gap-5 sm:gap-6 lg:gap-8">
      {items.map((item) => (
        <div key={item.label} className="min-w-[4.75rem]">
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-slate-400">{item.label}</p>
          <p className={`mt-1 tabular-nums text-2xl font-semibold tracking-tight sm:text-[1.75rem] ${item.valueClass}`}>
            {item.value}
          </p>
        </div>
      ))}
    </div>
  );
}
