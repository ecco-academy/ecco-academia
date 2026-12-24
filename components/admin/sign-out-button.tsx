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
      size="icon"
      aria-label="Cerrar sesión"
      title="Cerrar sesión"
      className="size-8 shrink-0 border bg-white text-gray-base"
      onClick={async () => {
        await signOut();
        router.push("/home");
        router.refresh();
      }}
    >
      <LogOut size={14} aria-hidden />
    </Button>
  );
}
