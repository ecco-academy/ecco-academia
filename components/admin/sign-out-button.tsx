"use client";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signOut } from "@/app/auth/sign-out";

export function SignOutButton() {
  const router = useRouter();
  return (
    <Button
      variant="ghost"
      size="sm"
      className="justify-start text-gray-base"
      onClick={async () => {
        await signOut();
        router.push("/home");
        router.refresh();
      }}
    >
      <LogOut size={14} aria-hidden />
      Cerrar sesión
    </Button>
  );
}
