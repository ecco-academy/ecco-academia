import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/server/auth";
import { Image } from "@/components/ui/image";
import { AdminNav } from "@/components/admin/admin-nav";
import { SignOutButton } from "@/components/admin/sign-out-button";

export const metadata: Metadata = {
  title: { template: "%s · Admin Ecco", default: "Admin Ecco" },
  robots: { index: false, follow: false },
};

/**
 * Solo rol admin. proxy.ts ya exige sesión; aquí se exige el rol y a quien no
 * lo tiene se le responde 404. Ojo: un layout no se vuelve a ejecutar en cada
 * navegación entre sus páginas, así que cada página y cada server action de
 * /admin también llama a requireAdmin() (directamente o vía lib/server/admin).
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="bg-white border-b lg:border-b-0 lg:border-r px-4 py-4 lg:py-6 flex flex-col gap-4 lg:sticky lg:top-0 lg:h-screen">
        <div className="flex items-center justify-between lg:block">
          <Link href="/admin" className="flex items-center gap-2">
            <Image src="/logo.png" alt="Ecco" width={80} height={80} className="h-8 w-auto" />
            <span className="text-sm font-semibold text-gray-dark">Administración</span>
          </Link>
        </div>
        <AdminNav />
        <div className="hidden lg:flex flex-col gap-1 mt-auto border-t pt-4">
          <span className="px-3 text-sm font-medium text-gray-dark truncate">{admin.fullName || "Admin"}</span>
          <span className="px-3 text-xs text-gray-base truncate mb-2">{admin.email}</span>
          <Link
            href="/home"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-base hover:bg-gray-100 hover:text-gray-dark"
          >
            <ArrowLeft size={14} aria-hidden />
            Ver la academia
          </Link>
          <SignOutButton />
        </div>
      </aside>
      <main className="px-4 md:px-8 py-6 lg:py-10 max-w-6xl w-full">{children}</main>
    </div>
  );
}
