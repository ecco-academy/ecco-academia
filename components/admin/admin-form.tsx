"use client";

import { useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toastResult } from "@/components/admin/toast-result";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/utils";
import type { ActionResult } from "@/types/admin";

/**
 * Formulario del panel. Llama a la acción desde onSubmit y no con `action={…}`
 * porque React vacía los campos tras una acción, y con un error se perdería lo
 * que se había escrito.
 */
export function AdminForm({
  action,
  submitLabel = "Guardar",
  resetOnSuccess = false,
  onSuccess,
  actions,
  className,
  children,
}: {
  action: (form: FormData) => Promise<ActionResult>;
  submitLabel?: string;
  /** Para los formularios de «añadir», que se vuelven a usar. */
  resetOnSuccess?: boolean;
  onSuccess?: () => void;
  /** Otros botones, al lado del de guardar. */
  actions?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      ref={form}
      className={cn("space-y-5", className)}
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        const data = new FormData(event.currentTarget);
        startTransition(async () => {
          let next: ActionResult;
          try {
            next = await action(data);
          } catch {
            next = {
              ok: false,
              error: "No hay conexión con el servidor. Vuelve a intentarlo.",
            };
          }
          toastResult(next);
          if (next.ok) onSuccess?.();
          if (next.ok && next.redirectTo) router.push(next.redirectTo);
          else if (next.ok && resetOnSuccess) form.current?.reset();
        });
      }}
    >
      {children}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="animate-spin" aria-hidden />}
          {submitLabel}
        </Button>
        {actions}
      </div>
    </form>
  );
}
