"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/utils";

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};
const MAX_BYTES = 5 * 1024 * 1024;

/**
 * Sube la imagen directamente al almacén «images» (solo el admin tiene permiso)
 * y deja su URL en un campo oculto; se aplica al guardar el formulario.
 */
export function ImageField({
  name,
  label,
  hint,
  folder,
  defaultValue,
  previewClassName,
}: {
  name: string;
  label: string;
  hint?: string;
  folder: "portadas" | "instructores";
  defaultValue: string | null;
  previewClassName?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(defaultValue ?? "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = async (file: File) => {
    const extension = EXTENSIONS[file.type];
    if (!extension) return setError("Usa una imagen JPG, PNG, WebP o AVIF.");
    if (file.size > MAX_BYTES) return setError("La imagen supera los 5 MB.");
    setError(null);
    setUploading(true);
    const images = createClient().storage.from("images");
    const path = `${folder}/${crypto.randomUUID()}.${extension}`;
    const { error } = await images.upload(path, file, {
      cacheControl: "31536000",
    });
    setUploading(false);
    if (error) {
      console.error("Subida de imagen:", error);
      return setError(
        /bucket not found/i.test(error.message)
          ? "Falta aplicar la última migración en la base de datos."
          : "No se pudo subir la imagen. Vuelve a intentarlo.",
      );
    }
    setUrl(images.getPublicUrl(path).data.publicUrl);
  };

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <input type="hidden" name={name} value={url} />
      <div className="flex flex-col items-start gap-3">
        <button
          type="button"
          aria-label={`${url ? "Cambiar" : "Subir"} imagen: ${label}`}
          disabled={uploading}
          onClick={() => input.current?.click()}
          className={cn(
            "flex max-w-full shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg border bg-muted text-gray-base transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-default disabled:opacity-60",
            previewClassName,
          )}
        >
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element -- vista previa puntual
            <img src={url} alt="" className="size-full object-cover" />
          ) : (
            <ImagePlus className="size-5" aria-hidden />
          )}
        </button>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={uploading}
            onClick={() => input.current?.click()}
          >
            {uploading && <Loader2 className="animate-spin" aria-hidden />}
            {url ? "Cambiar imagen" : "Subir imagen"}
          </Button>
          {url && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setUrl("")}
            >
              Quitar
            </Button>
          )}
        </div>
        <input
          ref={input}
          type="file"
          accept={Object.keys(EXTENSIONS).join()}
          aria-label={label}
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void upload(file);
          }}
        />
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : (
        hint && <p className="text-sm text-gray-base">{hint}</p>
      )}
    </div>
  );
}
