"use server";

import { revalidatePath } from "next/cache";

import { removeStorageObjects, storagePathFromPublicUrl } from "@/lib/storage";
import { createClient } from "@/lib/supabase/server";
import type { PatientImageType } from "@/types/patient";

export type ImageActionState = { error?: string; ok?: boolean };

export async function registerPatientImage(
  patientId: string,
  type: PatientImageType,
  imageUrl: string,
): Promise<ImageActionState> {
  const url = imageUrl.trim();
  if (!url) return { error: "Пустая ссылка на изображение" };
  if (type !== "before" && type !== "after") return { error: "Некорректный тип фото" };

  const supabase = await createClient();
  const { error } = await supabase.from("patient_images").insert({
    patient_id: patientId,
    type,
    image_url: url,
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
    .select("id, image_url, patient_id")
    .eq("id", imageId)
    .eq("patient_id", patientId)
    .maybeSingle();

  if (fetchErr) return { error: fetchErr.message };
  if (!row) return { error: "Запись не найдена" };

  const path = storagePathFromPublicUrl(String(row.image_url));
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
