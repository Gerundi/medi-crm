export type PatientStatus = "active" | "inactive" | "in_progress";

export type Patient = {
  id: string;
  full_name: string;
  phone: string | null;
  social_link: string | null;
  birth_date: string | null;
  last_visit_date: string | null;
  plasma_transplant_date: string | null;
  plasma_course_active: boolean;
  plasma_first_session_date: string | null;
  plasma_next_session_date: string | null;
  plasma_sessions_done: number;
  plasma_last_session_date: string | null;
  status: PatientStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type PatientImageType = "before" | "after";

export type PatientImage = {
  id: string;
  patient_id: string;
  type: PatientImageType;
  created_at: string;
  /** Signed URL (короткий TTL), подставляется на сервере */
  image_url: string;
};

export type PatientWithImages = Patient & {
  images: PatientImage[];
};
