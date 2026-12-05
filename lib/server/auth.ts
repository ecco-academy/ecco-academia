import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type UserRole = Database["public"]["Enums"]["user_role"];

export interface SessionUser {
  id: string;
  email: string | null;
  fullName: string;
  role: UserRole;
}

/**
 * Usuario de la petición actual, o null sin sesión. Se calcula una vez por
 * petición (cache). La identidad sale de getClaims() (JWT verificado) y el rol
 * de profiles: nunca de user_metadata, que el usuario puede modificar.
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", claims.sub)
    .maybeSingle();
  if (error) throw new Error(`No se pudo leer el perfil: ${error.message}`);

  return {
    id: claims.sub,
    email: typeof claims.email === "string" ? claims.email : null,
    fullName: profile?.full_name ?? "",
    role: profile?.role ?? "student",
  };
});

/** Exige sesión; si no hay, manda al login y vuelve a `returnTo`. */
export async function requireUser(returnTo: string): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect(`/auth/login?redirectTo=${encodeURIComponent(returnTo)}`);
  return user;
}

/** Exige rol admin. A quien no lo es se le responde 404: no se revela que /admin existe. */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") notFound();
  return user;
}
