"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/types/admin";

/** Botón que ejecuta una acción del panel, con confirmación si se pide. */
export function ActionButton({
  action,
  confirm,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "onClick" | "type"> & {
  action: () => Promise<ActionResult>;
  /** Pregunta antes de hacer algo que no se puede deshacer. */
  confirm?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        {...props}
        type="button"
        disabled={pending || props.disabled}
        onClick={() => {
          if (confirm && !window.confirm(confirm)) return;
          setError(null);
          startTransition(async () => {
            try {
              const result = await action();
              if (!result.ok) setError(result.error);
              else if (result.redirectTo) router.push(result.redirectTo);
            } catch {
              setError("No hay conexión con el servidor.");
            }
          });
        }}
      >
        {children}
      </Button>
      {error && (
        <span role="alert" className="text-sm text-destructive">
          {error}
        </span>
      )}
    </>
  );
}
