import type { Metadata } from "next";
import type { ReactNode } from "react";
import { projectName } from "../config/project";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: projectName, template: "%s | " + projectName },
  description: "Explora ciudades y municipios de Colombia con mapas y datos de ruido, seguridad, movilidad y condiciones de vida según la cobertura local.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-CO">
      <body className="bg-[#f9f6ee] text-stone-900 antialiased">{children}</body>
    </html>
  );
}
