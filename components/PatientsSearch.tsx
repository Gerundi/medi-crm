"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";

export function PatientsSearch({ initial }: { initial: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(initial);
  const [pending, startTransition] = useTransition();

  function apply(next: string) {
    const sp = new URLSearchParams(params.toString());
    const t = next.trim();
    if (t) sp.set("q", t);
    else sp.delete("q");
    startTransition(() => {
      router.push(`/patients?${sp.toString()}`);
    });
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    apply(q);
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Поиск по имени…"
        title="Поиск по Enter"
        className="h-12 min-h-[48px] w-full flex-1 rounded-2xl border-0 bg-slate-50/90 px-4 text-sm text-slate-800 shadow-inner shadow-slate-200/40 ring-1 ring-slate-200/70 transition placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/25"
        aria-label="Поиск по имени"
      />
      <div className="flex shrink-0 gap-2">
        <button
          type="submit"
          disabled={pending}
          className="h-12 min-h-[48px] rounded-2xl border border-slate-200/90 bg-white px-4 text-sm font-medium text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50"
        >
          Найти
        </button>
        {initial ? (
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              setQ("");
              apply("");
            }}
            className="h-12 min-h-[48px] rounded-2xl border border-transparent px-3 text-sm font-medium text-slate-500 transition hover:bg-slate-100/80 disabled:opacity-50"
          >
            Сброс
          </button>
        ) : null}
      </div>
    </form>
  );
}
