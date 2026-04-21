"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

export function PatientTableRow({ patientId, children }: { patientId: string; children: ReactNode }) {
  const router = useRouter();

  return (
    <tr
      className="cursor-pointer border-b border-slate-100/90 transition-colors duration-150 last:border-b-0 hover:bg-teal-50/[0.45]"
      onClick={() => router.push(`/patients/${patientId}`)}
    >
      {children}
    </tr>
  );
}

export function PatientTablePhone({ phone }: { phone: string }) {
  return (
    <a
      className="tabular-nums text-slate-600 transition hover:text-teal-800 hover:underline"
      href={`tel:${phone.replace(/\s/g, "")}`}
      onClick={(e) => e.stopPropagation()}
    >
      {phone}
    </a>
  );
}
