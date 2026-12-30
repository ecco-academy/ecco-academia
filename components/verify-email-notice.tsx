"use client";

import { useEffect, useState, useTransition } from "react";
import { Loader2, MailCheck } from "lucide-react";
import { resendVerification } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";

/** Supabase no deja pedir otro correo hasta pasado un minuto. */
const WAIT_S = 60;

/** Aviso de que falta verificar el correo, con la opción de volver a enviarlo. */
export function VerifyEmailNotice({
  email,
  redirectTo,
  justSent,
}: {
  email: string;
  redirectTo: string;
  /** Acaba de salir un correo: hay que esperar para pedir otro. */
  justSent: boolean;
}) {
  const [wait, setWait] = useState(justSent ? WAIT_S : 0);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (wait === 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const resend = () =>
    startTransition(async () => {
      try {
        const { error } = await resendVerification(email, redirectTo);
        setMessage(error ?? "Te hemos enviado otro correo.");
        if (!error) setWait(WAIT_S);
      } catch {
        setMessage("No hay conexión. Vuelve a intentarlo.");
      }
    });

  return (
    <div className="text-center">
      <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary-dark">
        <MailCheck className="size-7" strokeWidth={1.75} aria-hidden />
      </span>
      <div role="status">
        <h2 className="mb-2 text-2xl font-semibold text-heading">
          Verifica tu correo
        </h2>
        <p className="text-sm text-gray-600">
          {justSent
            ? "Te hemos enviado un enlace a "
            : "Antes de entrar tienes que abrir el enlace que enviamos a "}
          <strong className="font-semibold break-words text-heading">
            {email}
          </strong>
          . Al abrirlo entrarás directamente en tu cuenta.
        </p>
      </div>
      <p className="mt-4 text-sm text-gray-600">
        ¿No lo encuentras? Mira en la carpeta de spam o pide otro.
      </p>
      <Button
        type="button"
        variant="outline"
        className="mt-4 w-full"
        disabled={pending || wait > 0}
        onClick={resend}
      >
        {pending && <Loader2 className="animate-spin" aria-hidden />}
        {wait > 0 ? `Reenviar correo en ${wait} s` : "Reenviar correo"}
      </Button>
      <p role="status" className="mt-2 text-sm text-gray-600 empty:hidden">
        {message}
      </p>
    </div>
  );
}
