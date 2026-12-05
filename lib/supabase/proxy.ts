import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PRIVATE_ROUTES = [
  /^\/cuenta(\/|$)/,
  /^\/aprender(\/|$)/,
  /^\/admin(\/|$)/,
  /^\/courses\/[^/]+\/payment(\/|$)/,
];

const GUEST_ONLY_ROUTES = [/^\/auth\/login(\/|$)/, /^\/auth\/register(\/|$)/];

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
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
