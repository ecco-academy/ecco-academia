"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CharacterCount } from "@/components/admin/character-count";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils/utils";

const CONTROL =
  "w-full rounded-md border border-input bg-white px-3 text-[16px] shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 md:text-sm";

interface FieldProps {
  label: string;
  hint?: string;
  className?: string;
}

function Field({
  id,
  label,
  hint,
  className,
  count,
  children,
}: FieldProps & {
  id: string;
  count?: { length: number; max: number };
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {(hint || count) && (
        <div className="flex items-start gap-4">
          {hint && (
            <p id={`${id}-hint`} className="min-w-0 text-sm text-gray-base">
              {hint}
            </p>
          )}
          {count && <CharacterCount id={`${id}-count`} {...count} />}
        </div>
      )}
    </div>
  );
}

/**
 * Cuenta lo escrito en un campo con máximo. El máximo no se pasa al navegador
 * (`maxLength`) porque cortaría el texto al pegarlo sin avisar: se deja pasar,
 * se marca en rojo y el servidor no lo guarda.
 */
function useCount<T extends HTMLInputElement | HTMLTextAreaElement>(
  max: number | undefined,
  defaultValue: unknown,
) {
  const ref = useRef<T>(null);
  const [length, setLength] = useState(String(defaultValue ?? "").length);

  // Los formularios de «añadir» se vacían al guardar.
  useEffect(() => {
    const control = ref.current;
    const form = control?.form;
    if (!control || !form) return;
    const onReset = () => setLength(control.defaultValue.length);
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, []);

  return {
    count: max === undefined ? undefined : { length, max },
    control: {
      ref,
      onInput: (event: React.FormEvent<T>) =>
        setLength(event.currentTarget.value.length),
      "aria-invalid": (max !== undefined && length > max) || undefined,
    },
  };
}

const describedBy = (id: string, hint?: string, max?: number) =>
  [hint && `${id}-hint`, max !== undefined && `${id}-count`]
    .filter(Boolean)
    .join(" ") || undefined;

export function TextField({
  label,
  hint,
  className,
  maxLength,
  ...props
}: FieldProps & Omit<React.ComponentProps<"input">, "className">) {
  const id = useId();
  const { count, control } = useCount<HTMLInputElement>(
    maxLength,
    props.defaultValue,
  );
  return (
    <Field
      id={id}
      label={label}
      hint={hint}
      className={className}
      count={count}
    >
      <Input
        id={id}
        aria-describedby={describedBy(id, hint, maxLength)}
        className="bg-white"
        {...props}
        {...control}
      />
    </Field>
  );
}

export function TextareaField({
  label,
  hint,
  className,
  mono,
  maxLength,
  ...props
}: FieldProps & {
  mono?: boolean;
} & Omit<React.ComponentProps<"textarea">, "className">) {
  const id = useId();
  const { count, control } = useCount<HTMLTextAreaElement>(
    maxLength,
    props.defaultValue,
  );
  return (
    <Field
      id={id}
      label={label}
      hint={hint}
      className={className}
      count={count}
    >
      <textarea
        id={id}
        aria-describedby={describedBy(id, hint, maxLength)}
        className={cn(
          CONTROL,
          "block py-2 leading-relaxed",
          mono && "font-mono",
        )}
        {...props}
        {...control}
      />
    </Field>
  );
}

export function SelectField({
  label,
  hint,
  className,
  options,
  ...props
}: FieldProps & {
  options: { value: string; label: string }[];
} & Omit<React.ComponentProps<"select">, "className">) {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} className={className}>
      <select
        id={id}
        aria-describedby={hint && `${id}-hint`}
        className={cn(CONTROL, "h-9")}
        {...props}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function CheckboxField({
  label,
  hint,
  ...props
}: FieldProps & Omit<React.ComponentProps<"input">, "className" | "type">) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        type="checkbox"
        aria-describedby={hint && `${id}-hint`}
        className="mt-0.5 size-4 shrink-0 accent-primary-deep"
        {...props}
      />
      <div className="space-y-1">
        <Label htmlFor={id}>{label}</Label>
        {hint && (
          <p id={`${id}-hint`} className="text-sm text-gray-base">
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}
