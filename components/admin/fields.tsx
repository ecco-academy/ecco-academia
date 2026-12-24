import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils/utils";

const CONTROL =
  "w-full rounded-md border border-input bg-white px-3 text-[16px] shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm";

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
  children,
}: FieldProps & { id: string; children: React.ReactNode }) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-gray-base">
          {hint}
        </p>
      )}
    </div>
  );
}

export function TextField({
  label,
  hint,
  className,
  ...props
}: FieldProps & Omit<React.ComponentProps<"input">, "className">) {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} className={className}>
      <Input
        id={id}
        aria-describedby={hint && `${id}-hint`}
        className="bg-white"
        {...props}
      />
    </Field>
  );
}

export function TextareaField({
  label,
  hint,
  className,
  mono,
  ...props
}: FieldProps & {
  mono?: boolean;
} & Omit<React.ComponentProps<"textarea">, "className">) {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} className={className}>
      <textarea
        id={id}
        aria-describedby={hint && `${id}-hint`}
        className={cn(
          CONTROL,
          "block py-2 leading-relaxed",
          mono && "font-mono",
        )}
        {...props}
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
