"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import { registerPatientImage } from "@/app/actions/images";
import type { PatientImageType } from "@/types/patient";

const BUCKET = "patient-images";
const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

type Props = {
  patientId: string;
  type: PatientImageType;
  label: string;
};

export function PatientImageUploader({ patientId, type, label }: Props) {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "success">("idle");
  const [message, setMessage] = useState<string>("");

  const onPick = useCallback(async (fileList: FileList | null) => {
      const file = fileList?.[0];
      if (!file) return;

      setStatus("loading");
      setMessage("");

      if (!ALLOWED.has(file.type)) {
        setStatus("error");
        setMessage("Допустимы только изображения: JPEG, PNG, WebP, GIF.");
        return;
      }
      if (file.size > MAX_BYTES) {
        setStatus("error");
        setMessage("Файл слишком большой (максимум 10 МБ).");
        return;
      }

      try {
        const { createClient } = await import("@/lib/supabase/client");
        const supabase = createClient();

        const ext = file.name.includes(".") ? file.name.split(".").pop()!.toLowerCase() : "jpg";
        const safeExt = ["jpg", "jpeg", "png", "webp", "gif"].includes(ext) ? ext : "jpg";
        const path = `${patientId}/${type}/${crypto.randomUUID()}.${safeExt}`;

        const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

        if (upErr) {
          setStatus("error");
          setMessage(upErr.message || "Ошибка загрузки в хранилище");
          return;
        }

        const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path);
        const res = await registerPatientImage(patientId, type, pub.publicUrl);
        if (res.error) {
          setStatus("error");
          setMessage(res.error);
          return;
        }

        setStatus("success");
        setMessage("Файл загружен");
        router.refresh();
        setTimeout(() => setStatus("idle"), 2000);
      } catch (e) {
        setStatus("error");
        setMessage(e instanceof Error ? e.message : "Неизвестная ошибка");
      }
  }, [patientId, type, router]);

  return (
    <div className="rounded-xl border border-line bg-white p-4 shadow-sm">
      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line bg-surface-muted/50 px-4 py-6 text-center transition hover:border-accent/40 hover:bg-white">
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="sr-only"
          disabled={status === "loading"}
          onChange={(e) => {
            void onPick(e.target.files);
            e.target.value = "";
          }}
        />
        <span className="text-sm font-medium text-ink">
          {status === "loading" ? "Загрузка…" : `Загрузить фото (${label})`}
        </span>
        <span className="text-xs text-ink-muted">JPEG, PNG, WebP, GIF · до 10 МБ</span>
      </label>
      {message ? (
        <p
          className={`mt-2 text-center text-xs ${status === "error" ? "text-red-600" : "text-emerald-700"}`}
          role="status"
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
