"use client";

import { useState } from "react";

import { deletePatient } from "@/app/actions/patients";

export function DeletePatientSection({ patientId, patientName }: { patientId: string; patientName: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-red-200/80 bg-red-50/40 p-4 sm:p-5">
      {!open ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-red-900/90">Удаление навсегда сотрёт карточку и все фото в хранилище.</p>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="h-10 shrink-0 rounded-xl border border-red-300 bg-white px-4 text-sm font-semibold text-red-800 transition hover:bg-red-100"
          >
            Удалить пациента…
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm font-medium text-red-950">
            Удалить пациента «{patientName}»? Это действие нельзя отменить.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="h-10 rounded-xl border border-line bg-white px-4 text-sm font-medium text-ink"
            >
              Отмена
            </button>
            <form action={deletePatient}>
              <input type="hidden" name="id" value={patientId} />
              <button
                type="submit"
                className="h-10 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
              >
                Да, удалить
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
