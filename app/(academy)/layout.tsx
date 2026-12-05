import type { Metadata } from "next";
import "../globals.css";
import { getSessionUser } from "@/lib/server/auth";
import Header from "@/components/header";

export const metadata: Metadata = {
  title: "Ecco Academia",
  description: "Academia de masaje y bienestar",
};

export default async function AcademyLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getSessionUser();

  return (
    <div>
      <Header user={user} />
      {children}
    </div>
  );
}
