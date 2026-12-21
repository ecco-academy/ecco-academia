"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { BookOpen, LayoutDashboard, Users, Wallet } from "lucide-react";

const ITEMS = [
  { href: "/admin", label: "Resumen", icon: LayoutDashboard, ready: true },
  { href: "/admin/contenido", label: "Contenido", icon: BookOpen, ready: false },
  { href: "/admin/usuarios", label: "Usuarios", icon: Users, ready: false },
  { href: "/admin/ingresos", label: "Ingresos", icon: Wallet, ready: false },
] as const;

export function AdminNav({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Administración" className={className}>
      <ul className="flex lg:flex-col gap-1 overflow-x-auto">
        {ITEMS.map(({ href, label, icon: Icon, ready }) => {
          const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
          const base = "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap min-h-10";
          return (
            <li key={href} className="shrink-0">
              {ready ? (
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={clsx(
                    base,
                    active ? "bg-primary/15 text-gray-dark" : "text-gray-base hover:bg-gray-100 hover:text-gray-dark",
                  )}
                >
                  <Icon size={16} aria-hidden />
                  {label}
                </Link>
              ) : (
                <span className={clsx(base, "text-gray-400 cursor-not-allowed")} aria-disabled="true">
                  <Icon size={16} aria-hidden />
                  {label}
                  <span className="text-[11px] font-normal">pronto</span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
