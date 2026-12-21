import { createServerClient } from "@supabase/ssr";
import type { Database } from "@/types/database";
import { NextResponse, type NextRequest } from "next/server";

const PRIVATE_ROUTES = [
  /^\/cuenta(\/|$)/,
  /^\/aprender(\/|$)/,
  /^\/admin(\/|$)/,
  /^\/courses\/[^/]+\/payment(\/|$)/,
];

const GUEST_ONLY_ROUTES = [/^\/auth\/login(\/|$)/, /^\/auth\/register(\/|$)/];

// Solo administradores. Para el resto responde 404 sin pasar por el layout de
// /admin, así no se filtra ni su título. requireAdmin() sigue protegiendo cada
// página y acción: el proxy es la primera barrera, no la única.
const ADMIN_ROUTES = /^\/admin(\/|$)/;

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value),
            );
            supabaseResponse = NextResponse.next({ request });
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options),
            );
          } catch (e) {
            console.log("cookies error:>> ", e);
          }
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  const user = data?.claims ?? null;

  const { pathname, search } = request.nextUrl;

  if (!user && PRIVATE_ROUTES.some((r) => r.test(pathname))) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    url.search = `?redirectTo=${encodeURIComponent(pathname + search)}`;
    return redirectKeepingCookies(url, supabaseResponse);
  }

  // /admin: a quien no es admin se le sirve el 404 genérico ANTES de renderizar
  // nada del panel (ni metadatos), para no revelar que existe. El layout de
  // /admin repite la comprobación como segunda barrera.
  if (user && ADMIN_ROUTES.test(pathname)) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.sub)
      .maybeSingle();
    if (profile?.role !== "admin") {
      const url = request.nextUrl.clone();
      url.pathname = "/_no-encontrado";
      url.search = "";
      const response = NextResponse.rewrite(url, { status: 404 });
      supabaseResponse.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
      return response;
    }
  }

  if (user && GUEST_ONLY_ROUTES.some((r) => r.test(pathname))) {
    const url = request.nextUrl.clone();
    url.pathname = "/home";
    url.search = "";
    return redirectKeepingCookies(url, supabaseResponse);
  }

  return supabaseResponse;
}

function redirectKeepingCookies(url: URL, from: NextResponse) {
  const response = NextResponse.redirect(url);
  from.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
  return response;
}
