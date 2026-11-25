import type { Metadata } from "next";
import type { ReactNode } from "react";
import { projectName } from "../config/project";
import "./globals.css";

export const metadata: Metadata = {
  title: projectName,
  description: "Plataforma de inteligencia urbana para explorar Medellín.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-CO">
      <body className="bg-stone-50 text-stone-900 antialiased">{children}</body>
    </html>
  );
}
