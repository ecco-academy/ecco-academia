import type { Metadata } from "next";
import { Epilogue } from "next/font/google";
import "./globals.css";
import React from "react";
import dynamic from "next/dynamic";

const CrispChat = dynamic(() => import("../components/crisp"));

const epilogueSans = Epilogue({
  variable: "--font-geist-sans",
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
    <html lang="es">
      <body className={`${epilogueSans.variable} antialiased`}>
        {children}
        <CrispChat />
      </body>
    </html>
  );
}
