import type { Metadata } from "next";
import { Source_Sans_3 } from "next/font/google";
import "./globals.css";
import React from "react";
import dynamic from "next/dynamic";

const CrispChat = dynamic(() => import("../components/crisp"));

// Source Sans 3 es el nombre actual de Source Sans Pro. Es variable: un solo
// archivo trae todos los pesos.
const sourceSans = Source_Sans_3({
  variable: "--font-source-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ecco Academia",
  description: "Academia de masaje y bienestar",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // La variable va en <html> porque ahí aplica Tailwind la fuente base.
    <html lang="es" className={sourceSans.variable}>
      <body className="antialiased">
        {children}
        <CrispChat />
      </body>
    </html>
  );
}
