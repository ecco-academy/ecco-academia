import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeRedirectPath } from "@/lib/utils/safe-redirect";

/**
 * Enlace del correo de verificación: comprueba el código, deja la sesión
 * iniciada y lleva a donde iba el usuario.
 *
 * - `token_hash`: nuestra plantilla (supabase/templates). Sirve aunque el correo
 *   se abra en otro dispositivo.
 * - `code`: la plantilla de serie de Supabase. Solo inicia sesión en el mismo
 *   navegador en el que se hizo el registro.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const target = safeRedirectPath(params.get("redirectTo"));
  const tokenHash = params.get("token_hash");
  const code = params.get("code");

  const supabase = await createClient();
  let verified = false;
  if (tokenHash) {
    const { error } = await supabase.auth.verifyOtp({
      type: "email",
      token_hash: tokenHash,
    });
    verified = !error;
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    verified = !error;
  }
  if (!verified) {
    // Pulsar el enlace por segunda vez falla, pero puede que ya haya sesión.
    const { data } = await supabase.auth.getClaims();
    verified = Boolean(data?.claims);
  }

  redirect(
    verified
      ? target
      : `/auth/login?aviso=enlace&redirectTo=${encodeURIComponent(target)}`,
  );
}
