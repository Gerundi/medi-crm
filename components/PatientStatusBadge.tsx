import { PATIENT_STATUS_LABELS, statusBadgeClass } from "@/lib/patient-status";
import type { PatientStatus } from "@/types/patient";

export function PatientStatusBadge({
  status,
  className = "",
}: {
  status: PatientStatus;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ${statusBadgeClass(status)} ${className}`}
    >
      {PATIENT_STATUS_LABELS[status]}
    </span>
  );
}
