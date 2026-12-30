"use server";

import { headers } from "next/headers";
import { authErrorMessage } from "@/lib/auth-errors";
import { createClient } from "@/lib/supabase/server";
import { safeRedirectPath } from "@/lib/utils/safe-redirect";

/*
 * Devuelven objetos simples y no el error de Supabase: en producción, Next
 * oculta el mensaje de los objetos Error que se envían al navegador.
 */

export async function login(data: {
  email: string;
  password: string;
}): Promise<{ error?: string; needsVerification?: boolean }> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(data);
  if (!error) return {};
  if (error.code === "email_not_confirmed") return { needsVerification: true };
  return { error: authErrorMessage(error.code) };
}

export async function signUp(
  data: { name: string; email: string; password: string },
  redirectTo: string,
): Promise<{ error?: string; needsVerification?: boolean }> {
  const supabase = await createClient();
  const { data: result, error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      data: { first_name: data.name },
      emailRedirectTo: await confirmUrl(redirectTo),
    },
  });
  if (error) return { error: authErrorMessage(error.code) };
  // Sin sesión: Supabase espera a que se verifique el correo.
  return { needsVerification: !result.session };
}

export async function resendVerification(
  email: string,
  redirectTo: string,
): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: await confirmUrl(redirectTo) },
  });
  return error ? { error: authErrorMessage(error.code) } : {};
}

/**
 * A dónde lleva el enlace del correo. Supabase solo la acepta si está en su
 * lista de direcciones permitidas.
 */
async function confirmUrl(redirectTo: string): Promise<string> {
  const origin = (await headers()).get("origin") ?? "";
  return `${origin}/auth/confirm?redirectTo=${encodeURIComponent(safeRedirectPath(redirectTo))}`;
}
