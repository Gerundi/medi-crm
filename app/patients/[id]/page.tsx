import Link from "next/link";
import { notFound } from "next/navigation";

import { DeletePatientSection } from "@/components/DeletePatientSection";
import { LongAbsenceWarning } from "@/components/LongAbsenceWarning";
import { PatientCardQuickPanel } from "@/components/PatientCardQuickPanel";
import { PatientImageSection } from "@/components/PatientImageSection";
import { PlasmaTherapyPanel } from "@/components/PlasmaTherapyPanel";
import { showLongAbsenceWarning } from "@/lib/patient-absence";
import { getPatientById, listPatientImages } from "@/lib/patients";
import { formatDateRu } from "@/utils/date";
import { toHttpUrl } from "@/utils/link";

type PageProps = { params: Promise<{ id: string }> };

export default async function PatientDetailPage({ params }: PageProps) {
  const { id } = await params;
  const patient = await getPatientById(id);
  if (!patient) notFound();

  const images = await listPatientImages(id);
  const social = toHttpUrl(patient.social_link);
  const longAbsence = showLongAbsenceWarning(patient);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">Карточка пациента</p>
          <h1 className="mt-1 flex flex-wrap items-center gap-x-1 text-2xl font-semibold tracking-tight text-ink">
            {longAbsence ? <LongAbsenceWarning /> : null}
            <span>{patient.full_name}</span>
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/patients/${patient.id}/edit`}
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink shadow-sm transition hover:bg-surface-muted"
          >
            Редактировать
          </Link>
        </div>
      </div>

      <dl className="grid gap-4 rounded-2xl border border-line bg-white p-5 shadow-sm sm:grid-cols-2 sm:p-6">
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-ink-muted">Телефон</dt>
          <dd className="mt-1 text-sm text-ink">
            {patient.phone ? (
              <a className="font-medium text-accent hover:underline" href={`tel:${patient.phone.replace(/\s/g, "")}`}>
                {patient.phone}
              </a>
            ) : (
              "—"
            )}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-ink-muted">Соцсеть / мессенджер</dt>
          <dd className="mt-1 break-all text-sm">
            {social ? (
              <a href={social} target="_blank" rel="noopener noreferrer" className="font-medium text-accent hover:underline">
                {patient.social_link}
              </a>
            ) : (
              "—"
            )}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-ink-muted">Дата рождения</dt>
          <dd className="mt-1 text-sm text-ink">{formatDateRu(patient.birth_date)}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-ink-muted">Последний приём</dt>
          <dd className="mt-1 text-sm text-ink">{formatDateRu(patient.last_visit_date)}</dd>
        </div>
      </dl>

      <PatientCardQuickPanel patient={patient} />
      <PlasmaTherapyPanel patient={patient} />

      <div className="grid gap-6 lg:grid-cols-2 lg:items-stretch">
        <PatientImageSection patientId={patient.id} title="Фото «до»" type="before" images={images} />
        <PatientImageSection patientId={patient.id} title="Фото «после»" type="after" images={images} />
      </div>

      <DeletePatientSection patientId={patient.id} patientName={patient.full_name} />
    </div>
  );
}
