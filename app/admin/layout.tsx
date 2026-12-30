import type { Metadata } from "next";
import { requireAdmin } from "@/lib/server/auth";
import Header from "@/components/header";
import { AdminNav } from "@/components/admin/admin-nav";
import { Toaster } from "@/components/ui/sonner";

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
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  return (
    <>
      {/* Fuera de .admin para que se vea igual que en el resto de la web. */}
      <Header user={admin} />
      <div className="admin min-h-screen pt-14 lg:grid lg:grid-cols-[255px_minmax(0,1fr)]">
        {/* top-14: la altura de la cabecera fija. */}
        <aside className="border-b p-2 lg:sticky lg:top-14 lg:h-[calc(100dvh-3.5rem)] lg:overflow-y-auto lg:border-r lg:border-b-0">
          <AdminNav />
        </aside>
        <main className="w-full min-w-0 px-4 pb-8 lg:px-6">{children}</main>
      </div>
      {/* Debajo de la cabecera; abajo a la derecha está el chat de soporte. */}
      <Toaster
        position="top-right"
        offset={{ top: 72 }}
        mobileOffset={{ top: 72 }}
        closeButton
        containerAriaLabel="Avisos"
        toastOptions={{
          closeButtonAriaLabel: "Cerrar aviso",
          // Con un modal abierto, el resto de la página no recibe clics.
          style: { pointerEvents: "auto" },
        }}
      />
    </>
  );
}
