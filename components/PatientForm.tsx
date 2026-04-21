"use client";

import Link from "next/link";
import { useActionState } from "react";

import type { PatientFormState } from "@/app/actions/patients";
import { DdMmYyyyInput } from "@/components/DdMmYyyyInput";
import { PATIENT_STATUS_LABELS, PATIENT_STATUS_VALUES } from "@/lib/patient-status";
import type { Patient } from "@/types/patient";

type Props = {
  mode: "create" | "edit";
  patient?: Patient;
  action: (prev: PatientFormState, formData: FormData) => Promise<PatientFormState>;
};

const initial: PatientFormState = {};

export function PatientForm({ mode, patient, action }: Props) {
  const [state, formAction, pending] = useActionState(action, initial);

  return (
    <form action={formAction} className="space-y-6 rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-ink" htmlFor="full_name">
            ФИО <span className="text-red-600">*</span>
          </label>
          <input
            id="full_name"
            name="full_name"
            required
            minLength={2}
            defaultValue={patient?.full_name ?? ""}
            className="mt-1.5 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-ink shadow-sm transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            placeholder="Иванов Иван Иванович"
            autoComplete="name"
          />
          {state.fieldErrors?.full_name ? (
            <p className="mt-1 text-sm text-red-600">{state.fieldErrors.full_name}</p>
          ) : null}
        </div>

        <div>
          <label className="block text-sm font-medium text-ink" htmlFor="phone">
            Телефон
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            defaultValue={patient?.phone ?? ""}
            className="mt-1.5 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-ink shadow-sm transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            placeholder="+7 900 000-00-00"
            autoComplete="tel"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink" htmlFor="social_link">
            Соцсеть / мессенджер
          </label>
          <input
            id="social_link"
            name="social_link"
            type="text"
            defaultValue={patient?.social_link ?? ""}
            className="mt-1.5 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-ink shadow-sm transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            placeholder="https://t.me/username"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink" htmlFor="birth_date">
            Дата рождения
          </label>
          <DdMmYyyyInput
            key={`bd-${patient?.id ?? "new"}`}
            id="birth_date"
            name="birth_date"
            defaultIso={patient?.birth_date}
            autoComplete="bday"
          />
          {state.fieldErrors?.birth_date ? (
            <p className="mt-1 text-sm text-red-600">{state.fieldErrors.birth_date}</p>
          ) : null}
        </div>

        <div>
          <label className="block text-sm font-medium text-ink" htmlFor="last_visit_date">
            Дата последнего приёма
          </label>
          <DdMmYyyyInput
            key={`vd-${patient?.id ?? "new"}`}
            id="last_visit_date"
            name="last_visit_date"
            defaultIso={patient?.last_visit_date}
          />
          {state.fieldErrors?.last_visit_date ? (
            <p className="mt-1 text-sm text-red-600">{state.fieldErrors.last_visit_date}</p>
          ) : null}
        </div>

        <div>
          <label className="block text-sm font-medium text-ink" htmlFor="status">
            Статус
          </label>
          <select
            id="status"
            name="status"
            defaultValue={patient?.status ?? "active"}
            className="mt-1.5 w-full max-w-md rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink shadow-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          >
            {PATIENT_STATUS_VALUES.map((v) => (
              <option key={v} value={v}>
                {PATIENT_STATUS_LABELS[v]}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-ink" htmlFor="notes">
            Комментарий
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={4}
            defaultValue={patient?.notes ?? ""}
            placeholder="Заметки по пациенту…"
            maxLength={8000}
            className="mt-1.5 w-full resize-y rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink shadow-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </div>
      </div>

      {state.error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{state.error}</div>
      ) : null}

      <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">
        <Link
          href={mode === "edit" && patient ? `/patients/${patient.id}` : "/patients"}
          className="inline-flex h-11 items-center justify-center rounded-xl border border-line px-5 text-sm font-medium text-ink transition hover:bg-surface-muted"
        >
          Отмена
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 items-center justify-center rounded-xl bg-accent px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Сохранение…" : mode === "create" ? "Создать пациента" : "Сохранить изменения"}
        </button>
      </div>
    </form>
  );
}
