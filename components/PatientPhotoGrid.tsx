"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { deletePatientImage } from "@/app/actions/images";
import type { PatientImage, PatientImageType } from "@/types/patient";

type Props = {
  patientId: string;
  images: PatientImage[];
  variant: PatientImageType;
};

export function PatientPhotoGrid({ patientId, images, variant }: Props) {
  const router = useRouter();
  const [broken, setBroken] = useState<Record<string, boolean>>({});
  const [lightbox, setLightbox] = useState<PatientImage | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  const badgeText = variant === "before" ? "ДО" : "ПОСЛЕ";
  const badgeClass =
    variant === "before"
      ? "bg-zinc-900/80 text-white ring-1 ring-white/20"
      : "bg-teal-800/90 text-white ring-1 ring-white/25";

  const onDelete = useCallback(
    async (img: PatientImage) => {
      if (!window.confirm("Удалить это фото из карточки и из хранилища?")) return;
      const fd = new FormData();
      fd.set("image_id", img.id);
      fd.set("patient_id", patientId);
      const res = await deletePatientImage(fd);
      if (res.error) {
        window.alert(res.error);
        return;
      }
      setLightbox((cur) => (cur?.id === img.id ? null : cur));
      router.refresh();
    },
    [patientId, router],
  );

  if (images.length === 0) {
    return (
      <div className="flex min-h-[200px] flex-1 items-center justify-center rounded-xl border border-dashed border-line bg-surface-muted/50 px-4 py-8 text-center text-sm text-ink-muted">
        Нет фотографий
      </div>
    );
  }

  const modal =
    mounted && lightbox
      ? createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/88 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Просмотр фото"
            onClick={() => setLightbox(null)}
          >
            <button
              type="button"
              className="absolute right-4 top-4 z-[110] rounded-full bg-white/10 px-3 py-1.5 text-sm font-medium text-white ring-1 ring-white/30 transition hover:bg-white/20"
              onClick={(e) => {
                e.stopPropagation();
                setLightbox(null);
              }}
            >
              Закрыть
            </button>
            <div
              className="relative h-[min(88vh,820px)] w-[min(96vw,1100px)] max-w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={lightbox.image_url}
                alt=""
                fill
                className="rounded-lg object-contain shadow-2xl"
                sizes="100vw"
                unoptimized
                priority
              />
              <span
                className={`pointer-events-none absolute left-3 top-3 rounded-md px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider shadow-md ${badgeClass}`}
              >
                {badgeText}
              </span>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((img) => (
          <li
            key={img.id}
            className="group relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-line bg-zinc-100 shadow-sm"
          >
            <span
              className={`pointer-events-none absolute left-2 top-2 z-20 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow ${badgeClass}`}
            >
              {badgeText}
            </span>

            <button
              type="button"
              title="Удалить фото"
              className="absolute right-2 top-2 z-30 flex h-8 w-8 items-center justify-center rounded-lg bg-black/55 text-sm font-bold text-white shadow-md ring-1 ring-white/15 transition hover:bg-red-600"
              onClick={(e) => {
                e.stopPropagation();
                void onDelete(img);
              }}
            >
              ×
            </button>

            <button
              type="button"
              className="absolute inset-0 z-10 cursor-zoom-in"
              aria-label="Открыть крупно"
              onClick={() => setLightbox(img)}
            >
              {broken[img.id] ? (
                <div className="flex h-full w-full items-center justify-center bg-zinc-200 p-3 text-center text-xs text-ink-muted">
                  Ошибка превью — нажмите для просмотра по ссылке
                </div>
              ) : (
                <Image
                  src={img.image_url}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 45vw, 200px"
                  className="object-cover transition duration-300 ease-out group-hover:scale-105"
                  onError={() => setBroken((b) => ({ ...b, [img.id]: true }))}
                  unoptimized
                />
              )}
            </button>
          </li>
        ))}
      </ul>
      {modal}
    </>
  );
}
