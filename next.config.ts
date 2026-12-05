import type { NextConfig } from "next";

// Las imágenes se sirven desde el Storage del proyecto Supabase activo
// (local con `supabase start` o el remoto de producción).
const supabaseUrl = new URL(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://ioaufliufjeqhrehuoiv.supabase.co",
);

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: supabaseUrl.protocol.replace(":", "") as "http" | "https",
        hostname: supabaseUrl.hostname,
        port: supabaseUrl.port,
        pathname: "/storage/v1/object/public/images/**",
      },
    ],
  },
};

export default nextConfig;
