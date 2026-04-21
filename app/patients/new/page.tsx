import { PatientForm } from "@/components/PatientForm";

import { createPatient } from "@/app/actions/patients";

export default function NewPatientPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Новый пациент</h1>
        <p className="mt-1 text-sm text-ink-muted">ФИО обязательно, остальные поля по желанию</p>
      </div>
      <PatientForm mode="create" action={createPatient} />
    </div>
  );
}
