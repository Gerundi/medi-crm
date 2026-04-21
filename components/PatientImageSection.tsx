import type { PatientImage } from "@/types/patient";

import { PatientImageUploader } from "@/components/PatientImageUploader";
import { PatientPhotoGrid } from "@/components/PatientPhotoGrid";

export function PatientImageSection({
  patientId,
  title,
  type,
  images,
}: {
  patientId: string;
  title: string;
  type: "before" | "after";
  images: PatientImage[];
}) {
  const filtered = images.filter((i) => i.type === type);
  const label = type === "before" ? "до" : "после";

  return (
    <section className="flex h-full min-h-[360px] flex-col rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h2 className="text-base font-semibold text-ink">{title}</h2>
        <span className="text-xs font-medium uppercase tracking-wide text-ink-muted">{filtered.length} фото</span>
      </div>
      <div className="mt-4 flex min-h-0 flex-1 flex-col gap-4">
        <PatientImageUploader patientId={patientId} type={type} label={label} />
        <div className="flex min-h-[200px] flex-1 flex-col">
          <PatientPhotoGrid patientId={patientId} images={filtered} variant={type} />
        </div>
      </div>
    </section>
  );
}
