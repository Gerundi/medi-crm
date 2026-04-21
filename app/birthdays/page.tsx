import Link from "next/link";

import { EmptyState } from "@/components/EmptyState";
import { getUpcomingBirthdays } from "@/lib/birthdays";
import { listAllPatientsForBirthdays } from "@/lib/patients";
import { formatDateRu } from "@/utils/date";

export default async function BirthdaysPage() {
  const patients = await listAllPatientsForBirthdays();
  const upcoming = getUpcomingBirthdays(patients, 7);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Дни рождения</h1>
        <p className="mt-1 text-sm text-ink-muted">Ближайшие 7 дней, отсортировано по дате</p>
      </div>

      {upcoming.length === 0 ? (
        <EmptyState
          title="Нет дней рождения на этой неделе"
          description="Добавьте даты рождения пациентам или загляните позже."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
          <ul className="divide-y divide-line">
            {upcoming.map(({ patient, daysUntil }) => {
              const isToday = daysUntil === 0;
              return (
                <li key={patient.id}>
                  <div
                    className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 ${
                      isToday ? "bg-teal-50/80 ring-1 ring-inset ring-teal-200/80" : "hover:bg-surface-muted/50"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <Link href={`/patients/${patient.id}`} className="font-semibold text-ink hover:text-accent">
                        {patient.full_name}
                      </Link>
                      <p className="mt-1 text-sm text-ink-muted">
                        Род.: {formatDateRu(patient.birth_date)}
                        {patient.phone ? (
                          <>
                            {" · "}
                            <a
                              href={`tel:${patient.phone.replace(/\s/g, "")}`}
                              className="font-medium text-accent hover:underline"
                            >
                              {patient.phone}
                            </a>
                          </>
                        ) : null}
                      </p>
                    </div>
                    <div className="shrink-0 text-left sm:text-right">
                      {isToday ? (
                        <span className="inline-flex rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
                          Сегодня
                        </span>
                      ) : (
                        <span className="text-sm font-medium text-ink-muted">
                          через {daysUntil}{" "}
                          {daysUntil === 1 ? "день" : daysUntil < 5 ? "дня" : "дней"}
                        </span>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
