"use client";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import React, { useState } from "react";
import { BookOpen, LayoutDashboard, LogIn } from "lucide-react";
import Link from "next/link";
import clsx from "clsx";
import type { SessionUser } from "@/lib/server/auth";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { UserMenu, UserMenuAction } from "./user-menu";
import { signOut } from "../app/auth/sign-out";
import { useRouter } from "next/navigation";

export interface HeaderProps {
  user?: SessionUser | null;
  /** Contenido antes del logo, p. ej. el botón del menú lateral en móvil. */
  leading?: React.ReactNode;
  className?: string;
}

const Header: React.FC<HeaderProps> = ({ className, user, leading }) => {
  const router = useRouter();
  const [openUserMenu, setOpenUserMenu] = useState(false);

  const handleOpenUserMenu = (show: boolean) => {
    setOpenUserMenu(show);
  };
  const handleLogout = async () => {
    try {
      await signOut();
      router.push("/home");
      router.refresh();
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
  };

  const menuActions: UserMenuAction[] =
    user?.role === "admin"
      ? [
          {
            label: "Panel de administración",
            url: "/admin",
            icon: <LayoutDashboard height={14} />,
            onClick: () => setOpenUserMenu(false),
          },
        ]
      : [
          {
            label: "Mis cursos",
            url: "/cuenta/cursos",
            icon: <BookOpen height={14} />,
            onClick: () => setOpenUserMenu(false),
          },
        ];

  return (
    <header
      className={clsx(
        "flex items-center justify-between px-4 md:px-8 lg:px-10 h-14 bg-white fixed top-0 z-50 shadow-xs w-full",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        {leading}
        <Link href={"/home"}>
          <Image
            src="/logo.png"
            alt="Logo"
            width={80}
            height={80}
            className="h-8 lg:h-9 w-auto ms-1"
          />
        </Link>
      </div>
      <nav>
        {user ? (
          <Popover open={openUserMenu} onOpenChange={handleOpenUserMenu}>
            <PopoverTrigger>
              <div className="text-gray-700 hover:text-gray-900 flex items-center gap-3 hover:bg-transparent cursor-pointer">
                <span className="text-gray-dark font-medium text-sm">
                  {user.fullName}
                </span>
                <Avatar className="w-7 h-7">
                  <AvatarImage
                    src={"/user.png"}
                    alt={user.fullName || "Avatar"}
                  />
                </Avatar>
              </div>
            </PopoverTrigger>
            <PopoverContent className="p-0">
              <UserMenu
                userEmail={user.email ?? ""}
                userName={user.fullName}
                onLogout={handleLogout}
                menuActions={menuActions}
              />
            </PopoverContent>
          </Popover>
        ) : (
          <Link
            href="/auth/login"
            className="text-gray-700 hover:text-gray-900"
          >
            <Button variant="ghost" className="text-gray-700">
              Entrar
              <LogIn />
            </Button>
          </Link>
        )}
      </nav>
    </header>
  );
};

export default Header;
