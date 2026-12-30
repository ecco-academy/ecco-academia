"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toastResult } from "@/components/admin/toast-result";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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
  confirm?: {
    title: string;
    description: string;
    /** Texto del botón que confirma, por ejemplo «Borrar». */
    label: string;
  };
}) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [pending, startTransition] = useTransition();

  const run = () =>
    startTransition(async () => {
      try {
        const result = await action();
        toastResult(result);
        if (result.ok && result.redirectTo) router.push(result.redirectTo);
      } catch {
        toastResult({
          ok: false,
          error: "No hay conexión con el servidor. Vuelve a intentarlo.",
        });
      }
    });

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        {...props}
        type="button"
        disabled={pending || props.disabled}
        onClick={() => (confirm ? setAsking(true) : run())}
      >
        {children}
      </Button>
      {confirm && (
        <AlertDialog open={asking} onOpenChange={setAsking}>
          {/* .admin: se pinta fuera del panel y perdería sus estilos. */}
          <AlertDialogContent className="admin">
            <AlertDialogTitle>{confirm.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {confirm.description}
            </AlertDialogDescription>
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <AlertDialogCancel asChild>
                <Button type="button" variant="outline">
                  Cancelar
                </Button>
              </AlertDialogCancel>
              <AlertDialogAction asChild>
                <Button type="button" variant="destructive" onClick={run}>
                  {confirm.label}
                </Button>
              </AlertDialogAction>
            </div>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </>
  );
}
