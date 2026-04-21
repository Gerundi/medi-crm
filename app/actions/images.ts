"use server";

import { revalidatePath } from "next/cache";

import { removeStorageObjects } from "@/lib/storage";
import { createClient } from "@/lib/supabase/server";
import type { PatientImageType } from "@/types/patient";

export type ImageActionState = { error?: string; ok?: boolean };

export async function registerPatientImage(
  patientId: string,
  type: PatientImageType,
  storagePath: string,
): Promise<ImageActionState> {
  const path = storagePath.trim();
  if (!path) return { error: "Пустой путь к файлу" };
  if (type !== "before" && type !== "after") return { error: "Некорректный тип фото" };

  const prefix = `${patientId}/${type}/`;
  if (!path.startsWith(prefix)) {
    return { error: "Путь к файлу не соответствует пациенту и типу фото" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("patient_images").insert({
    patient_id: patientId,
    type,
    storage_path: path,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/patients/${patientId}`);
  return { ok: true };
}

export async function deletePatientImage(formData: FormData): Promise<{ error?: string }> {
  const imageId = String(formData.get("image_id") ?? "").trim();
  const patientId = String(formData.get("patient_id") ?? "").trim();
  if (!imageId || !patientId) {
    return { error: "Не указано фото" };
  }

  const supabase = await createClient();
  const { data: row, error: fetchErr } = await supabase
    .from("patient_images")
    .select("id, storage_path, patient_id")
    .eq("id", imageId)
    .eq("patient_id", patientId)
    .maybeSingle();

  if (fetchErr) return { error: fetchErr.message };
  if (!row) return { error: "Запись не найдена" };

  const path = String(row.storage_path ?? "").trim();
  if (path) {
    try {
      await removeStorageObjects(supabase, [path]);
    } catch {
      /* файл мог быть удалён вручную — продолжаем очистку БД */
    }
  }

  const { error: delErr } = await supabase.from("patient_images").delete().eq("id", imageId);
  if (delErr) return { error: delErr.message };

  revalidatePath(`/patients/${patientId}`);
  return {};
}
