"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { updatePatientQuickFields } from "@/app/actions/patients";
import { PATIENT_STATUS_LABELS, PATIENT_STATUS_VALUES } from "@/lib/patient-status";
import type { Patient } from "@/types/patient";

export function PatientCardQuickPanel({ patient }: { patient: Patient }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const fd = new FormData(e.currentTarget);
      const msg = await updatePatientQuickFields(patient.id, fd);
      if (msg) setError(msg);
      else router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-base font-semibold text-ink">Статус и комментарий</h2>
      <p className="mt-1 text-xs text-ink-muted">Можно менять прямо здесь, без перехода в полное редактирование.</p>
      <form onSubmit={onSubmit} className="mt-4 space-y-4">
        <div>
          <label className="block text-sm font-medium text-ink" htmlFor="card_status">
            Статус
          </label>
          <select
            id="card_status"
            name="status"
            defaultValue={patient.status}
            className="mt-1.5 w-full max-w-xs rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink shadow-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          >
            {PATIENT_STATUS_VALUES.map((v) => (
              <option key={v} value={v}>
                {PATIENT_STATUS_LABELS[v]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-ink" htmlFor="card_notes">
            Комментарий
          </label>
          <textarea
            id="card_notes"
            name="notes"
            rows={5}
            defaultValue={patient.notes ?? ""}
            placeholder="Заметки по пациенту…"
            maxLength={8000}
            className="mt-1.5 w-full resize-y rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink shadow-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </div>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-10 items-center justify-center rounded-xl bg-accent px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-accent-hover disabled:opacity-60"
        >
          {pending ? "Сохранение…" : "Сохранить"}
        </button>
      </form>
    </section>
  );
}
