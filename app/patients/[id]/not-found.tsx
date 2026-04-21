import Link from "next/link";

export default function PatientNotFound() {
  return (
    <div className="mx-auto max-w-md space-y-4 rounded-2xl border border-line bg-white p-8 text-center shadow-sm">
      <h1 className="text-lg font-semibold text-ink">Пациент не найден</h1>
      <p className="text-sm text-ink-muted">Возможно, запись удалена или ссылка устарела.</p>
      <Link href="/patients" className="inline-flex h-11 items-center justify-center rounded-xl bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-hover">
        К списку пациентов
      </Link>
    </div>
  );
}
