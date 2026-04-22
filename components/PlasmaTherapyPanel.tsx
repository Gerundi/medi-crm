"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { markPlasmaVisit, updatePatientPlasmaTherapy } from "@/app/actions/patients";
import { DdMmYyyyInput } from "@/components/DdMmYyyyInput";
import type { Patient } from "@/types/patient";

const PLASMA_TOTAL_SESSIONS = 12;

export function PlasmaTherapyPanel({ patient }: { patient: Patient }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [savePending, setSavePending] = useState(false);
  const [visitPending, setVisitPending] = useState(false);

  async function onSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSavePending(true);
    try {
      const fd = new FormData(e.currentTarget);
      const msg = await updatePatientPlasmaTherapy(patient.id, fd);
      if (msg) setError(msg);
      else router.refresh();
    } finally {
      setSavePending(false);
    }
  }

  async function onMarkVisit() {
    setError(null);
    setVisitPending(true);
    try {
      const msg = await markPlasmaVisit(patient.id);
      if (msg) setError(msg);
      else router.refresh();
    } finally {
      setVisitPending(false);
    }
  }

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-base font-semibold text-ink">Плазмотерапия</h2>
      <p className="mt-1 text-xs text-ink-muted">Пройдено: {patient.plasma_sessions_done} из {PLASMA_TOTAL_SESSIONS}</p>

      <form onSubmit={onSave} className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-ink" htmlFor="plasma_transplant_date">
            Пересадка: дата операции
          </label>
          <DdMmYyyyInput
            key={`plasma-transplant-${patient.id}`}
            id="plasma_transplant_date"
            name="plasma_transplant_date"
            defaultIso={patient.plasma_transplant_date}
          />
        </div>

        <div className="flex items-end">
          <label className="inline-flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm text-ink">
            <input
              type="checkbox"
              name="plasma_course_active"
              defaultChecked={patient.plasma_course_active}
              className="h-4 w-4 rounded border-line text-accent focus:ring-accent/20"
            />
            Курс плазмотерапии активен
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-ink" htmlFor="plasma_first_session_date">
            Первый сеанс
          </label>
          <DdMmYyyyInput
            key={`plasma-first-${patient.id}`}
            id="plasma_first_session_date"
            name="plasma_first_session_date"
            defaultIso={patient.plasma_first_session_date}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink" htmlFor="plasma_next_session_date">
            Следующий сеанс
          </label>
          <DdMmYyyyInput
            key={`plasma-next-${patient.id}`}
            id="plasma_next_session_date"
            name="plasma_next_session_date"
            defaultIso={patient.plasma_next_session_date}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink" htmlFor="plasma_sessions_done">
            Пройдено
          </label>
          <input
            id="plasma_sessions_done"
            name="plasma_sessions_done"
            type="number"
            min={0}
            max={PLASMA_TOTAL_SESSIONS}
            defaultValue={patient.plasma_sessions_done}
            className="mt-1.5 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink shadow-sm transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink" htmlFor="plasma_last_session_date">
            Последний сеанс
          </label>
          <DdMmYyyyInput
            key={`plasma-last-${patient.id}`}
            id="plasma_last_session_date"
            name="plasma_last_session_date"
            defaultIso={patient.plasma_last_session_date}
          />
        </div>

        {error ? <p className="sm:col-span-2 text-sm text-red-600">{error}</p> : null}

        <div className="sm:col-span-2 flex flex-wrap gap-2 pt-1">
          <button
            type="submit"
            disabled={savePending || visitPending}
            className="inline-flex h-10 items-center justify-center rounded-xl bg-accent px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-accent-hover disabled:opacity-60"
          >
            {savePending ? "Сохранение..." : "Сохранить"}
          </button>
          <button
            type="button"
            onClick={() => void onMarkVisit()}
            disabled={savePending || visitPending}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink shadow-sm transition hover:bg-surface-muted disabled:opacity-60"
          >
            {visitPending ? "Обновление..." : "Отметить посещение"}
          </button>
        </div>
      </form>
    </section>
  );
}
