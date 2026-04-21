import type { SupabaseClient } from "@supabase/supabase-js";

export const PATIENT_IMAGES_BUCKET = "patient-images";

/** TTL signed URL (секунды); страницу при длительном просмотре обновите при истечении */
export const PATIENT_IMAGE_SIGNED_URL_TTL = 180;

/** Путь в bucket из старого публичного URL (миграции / отладка) */
export function storagePathFromPublicUrl(imageUrl: string): string | null {
  const u = imageUrl.trim();
  const marker = `/object/public/${PATIENT_IMAGES_BUCKET}/`;
  const i = u.indexOf(marker);
  if (i === -1) return null;
  const path = decodeURIComponent(u.slice(i + marker.length).split("?")[0] ?? "");
  return path || null;
}

/** Подписанные URL для списка путей (роль authenticated в Storage RLS). */
export async function signPatientImageUrls(
  supabase: SupabaseClient,
  paths: string[],
): Promise<Map<string, string>> {
  const unique = [...new Set(paths.filter(Boolean))];
  const map = new Map<string, string>();
  await Promise.all(
    unique.map(async (path) => {
      const { data, error } = await supabase.storage
        .from(PATIENT_IMAGES_BUCKET)
        .createSignedUrl(path, PATIENT_IMAGE_SIGNED_URL_TTL);
      if (error || !data?.signedUrl) {
        throw new Error(error?.message ?? `Не удалось подписать: ${path}`);
      }
      map.set(path, data.signedUrl);
    }),
  );
  return map;
}

/** Все объекты в `{patientId}/before|after/*` для удаления */
export async function listPatientStorageObjectPaths(
  supabase: SupabaseClient,
  patientId: string,
): Promise<string[]> {
  const paths: string[] = [];
  for (const folder of ["before", "after"] as const) {
    const prefix = `${patientId}/${folder}`;
    const { data, error } = await supabase.storage.from(PATIENT_IMAGES_BUCKET).list(prefix);
    if (error) continue;
    for (const f of data ?? []) {
      if (f.name) paths.push(`${prefix}/${f.name}`);
    }
  }
  return paths;
}

export async function removeStorageObjects(supabase: SupabaseClient, paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  const chunk = 100;
  for (let i = 0; i < paths.length; i += chunk) {
    const slice = paths.slice(i, i + chunk);
    const { error } = await supabase.storage.from(PATIENT_IMAGES_BUCKET).remove(slice);
    if (error) throw new Error(error.message);
  }
}
