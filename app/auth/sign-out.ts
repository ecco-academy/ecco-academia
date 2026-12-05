import { createClient } from "@/lib/supabase/client";

export async function signOut() {
  // El cliente se crea al llamar, no al importar el módulo: así el import no
  // exige las variables de entorno durante el build/SSR.
  const supabase = createClient();
  await supabase.auth.signOut();
}
