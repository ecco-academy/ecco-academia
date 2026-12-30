"use client";

import { useState } from "react";
import { AdminForm } from "@/components/admin/admin-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { ActionResult } from "@/types/admin";

/** Botón que abre un formulario del panel en un modal; al guardar, se cierra. */
export function FormDialog({
  icon,
  label,
  context,
  title,
  action,
  submitLabel,
  children,
}: {
  icon?: React.ReactNode;
  label: string;
  /** Completa el nombre del botón para lectores de pantalla. */
  context: string;
  title: string;
  action: (form: FormData) => Promise<ActionResult>;
  submitLabel: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm">
          {icon}
          {label}
          <span className="sr-only"> {context}</span>
        </Button>
      </DialogTrigger>
      {/* .admin: el modal se pinta fuera del panel y perdería sus estilos. */}
      <DialogContent className="admin" aria-describedby={undefined}>
        <DialogTitle>{title}</DialogTitle>
        <AdminForm
          action={action}
          submitLabel={submitLabel}
          onSuccess={() => setOpen(false)}
        >
          {children}
        </AdminForm>
      </DialogContent>
    </Dialog>
  );
}
