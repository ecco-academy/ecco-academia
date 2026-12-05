import type { NextConfig } from "next";

// Las imágenes se sirven desde el Storage del proyecto Supabase activo
// (local con `npm run db:start` o el remoto de producción).
function supabaseUrl(): URL {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!raw) {
    throw new Error(
      "Falta NEXT_PUBLIC_SUPABASE_URL. Ponla en .env.local (ver .env.example): " +
        "la URL del proyecto en Supabase > Settings > API, o http://127.0.0.1:54321 en local.",
    );
  }
  try {
    return new URL(raw);
  } catch {
    throw new Error(`NEXT_PUBLIC_SUPABASE_URL no es una URL válida: "${raw}"`);
  }
}

const url = supabaseUrl();

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: url.protocol.replace(":", "") as "http" | "https",
        hostname: url.hostname,
        port: url.port,
        pathname: "/storage/v1/object/public/images/**",
      },
    ],
  },
};

export default nextConfig;
