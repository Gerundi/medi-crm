import { notFound } from "next/navigation";

import { PatientForm } from "@/components/PatientForm";

import { updatePatient } from "@/app/actions/patients";
import { getPatientById } from "@/lib/patients";

type PageProps = { params: Promise<{ id: string }> };

export default async function EditPatientPage({ params }: PageProps) {
  const { id } = await params;
  const patient = await getPatientById(id);
  if (!patient) notFound();

  const boundUpdate = updatePatient.bind(null, patient.id);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Редактирование</h1>
        <p className="mt-1 text-sm text-ink-muted">{patient.full_name}</p>
      </div>
      <PatientForm mode="edit" patient={patient} action={boundUpdate} />
    </div>
  );
}
