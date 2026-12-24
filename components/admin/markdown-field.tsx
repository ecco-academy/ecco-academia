"use client";

import { useId, useState } from "react";
import { LessonNotes } from "@/components/player/lesson-notes";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

/** Editor de Markdown con vista previa igual a la que ve el alumno. */
export function MarkdownField({
  name,
  label,
  defaultValue,
}: {
  name: string;
  label: string;
  defaultValue: string;
}) {
  const id = useId();
  const [text, setText] = useState(defaultValue);
  const [preview, setPreview] = useState(false);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-4">
        <Label htmlFor={id}>{label}</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-pressed={preview}
          onClick={() => setPreview(!preview)}
        >
          {preview ? "Seguir editando" : "Vista previa"}
        </Button>
      </div>
      {preview && (
        <div className="rounded-md border bg-background px-4 py-6 sm:px-8">
          {text.trim() ? (
            <LessonNotes markdown={text} />
          ) : (
            <p className="text-gray-base">Sin contenido.</p>
          )}
        </div>
      )}
      {/* Oculto y no desmontado: así se envía también con la vista previa abierta. */}
      <textarea
        id={id}
        name={name}
        hidden={preview}
        rows={24}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="w-full rounded-md border border-input bg-white px-3 py-2 font-mono text-[16px] leading-relaxed shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm"
      />
      <p className="text-sm text-gray-base">
        Formato Markdown: <code>## Título</code>, <code>### Subtítulo</code>,{" "}
        <code>- punto</code>, <code>**negrita**</code>,{" "}
        <code>&gt; cuadro destacado</code>, <code>- [ ] tarea</code>.
      </p>
    </div>
  );
}
