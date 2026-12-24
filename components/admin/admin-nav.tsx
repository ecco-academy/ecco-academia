"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import {
  ArrowUpRight,
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  Users,
  Wallet,
} from "lucide-react";

const GROUPS = [
  {
    items: [{ href: "/admin", label: "Resumen", icon: LayoutDashboard }],
  },
  {
    title: "Academia",
    items: [
      { href: "/admin/contenido", label: "Contenido", icon: BookOpen },
      {
        href: "/admin/instructores",
        label: "Instructores",
        icon: GraduationCap,
      },
    ],
  },
  {
    title: "Negocio",
    items: [
      { href: "/admin/usuarios", label: "Usuarios", icon: Users },
      { href: "/admin/ingresos", label: "Ingresos", icon: Wallet },
    ],
  },
];

const ITEM =
  "flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm font-medium whitespace-nowrap transition-colors";
const IDLE = "text-gray-dark hover:bg-neutral-200/50";

export function AdminNav({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Administración"
      className={clsx(
        "flex gap-0.5 overflow-x-auto [scrollbar-width:none] lg:flex-col",
        className,
      )}
    >
      {GROUPS.map(({ title, items }) => (
        <div key={title ?? "inicio"} className="contents lg:block">
          {title && (
            <p className="hidden px-2.5 pt-4 pb-1.5 text-xs text-gray-base lg:block">
              {title}
            </p>
          )}
          <ul className="flex shrink-0 gap-0.5 lg:flex-col">
            {items.map(({ href, label, icon: Icon }) => {
              const active =
                href === "/admin"
                  ? pathname === href
                  : pathname.startsWith(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={clsx(
                      ITEM,
                      active ? "bg-neutral-200/80 text-heading" : IDLE,
                    )}
                  >
                    <Icon size={16} aria-hidden />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <Link href="/home" className={clsx(ITEM, IDLE, "mt-4 hidden lg:flex")}>
        <ArrowUpRight size={16} aria-hidden />
        Ver la academia
      </Link>
    </nav>
  );
}
