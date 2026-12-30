"use client";
import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { login } from "@/app/auth/actions";
import { LoginForm, LoginFormFields } from "@/components/login-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { VerifyEmailNotice } from "@/components/verify-email-notice";
import Image from "@/components/ui/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function LoginCard({
  redirectTo,
  linkFailed,
}: {
  redirectTo: string;
  /** Viene de un enlace de verificación caducado o ya usado. */
  linkFailed: boolean;
}) {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loadingLogin, setLoadingLogin] = useState(false);
  /** Cuenta que intentó entrar sin haber verificado el correo. */
  const [unverified, setUnverified] = useState<string | null>(null);

  const handleLogin = async (data: LoginFormFields) => {
    try {
      setLoadingLogin(true);
      setErrorMessage(null);
      const res = await login({
        email: data.email,
        password: data.password,
      });
      if (res.error) {
        setErrorMessage(res.error);
        return;
      }
      if (res.needsVerification) {
        setUnverified(data.email);
        return;
      }
      router.push(redirectTo);
      router.refresh();
    } catch (error) {
      console.error("Login error:", error);
      setErrorMessage(
        "Por favor verifique su conexión a internet y si persiste el error contacte con soporte",
      );
    } finally {
      setLoadingLogin(false);
    }
  };

  if (unverified) {
    return (
      <Card className="w-full max-w-[400px]">
        <CardContent>
          <VerifyEmailNotice
            email={unverified}
            redirectTo={redirectTo}
            justSent={false}
          />
          <button
            type="button"
            onClick={() => setUnverified(null)}
            className="mx-auto mt-4 block cursor-pointer text-sm font-medium text-black hover:underline"
          >
            Volver a iniciar sesión
          </button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-[400px]">
      <CardContent>
        <Image
          src="/logo.png"
          alt="Ecco Academia Logo"
          width={32}
          height={32}
          className="mx-auto mb-2"
        />
        <h2 className="text-2xl font-semibold mb-2 text-center text-heading">
          Iniciar Sesión
        </h2>
        <p className="text-sm text-gray-600 mb-7">
          Bienvenido a Ecco Academia. Introduce tus credenciales para comenzar.
        </p>

        <div>
          {linkFailed && !errorMessage && (
            <Alert className="mb-4">
              <AlertTitle>El enlace ya no es válido</AlertTitle>
              <AlertDescription>
                Ha caducado o ya se usó. Inicia sesión: si tu correo sigue sin
                verificar, podrás pedir otro enlace.
              </AlertDescription>
            </Alert>
          )}
          {errorMessage && (
            <Alert variant="destructive" className="mb-4">
              <AlertTitle>Error al iniciar sesión</AlertTitle>
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}
          <LoginForm
            onSubmit={handleLogin}
            submitButtonText="Iniciar Sesión"
            loading={loadingLogin}
          />
        </div>
        <span className="text-sm text-gray-500 mt-4 block text-center">
          ¿No tienes una cuenta?{" "}
          <Link
            href={`/auth/register?redirectTo=${encodeURIComponent(redirectTo)}`}
            className="text-black hover:underline font-medium"
          >
            Crear cuenta
          </Link>
        </span>
      </CardContent>
    </Card>
  );
}
