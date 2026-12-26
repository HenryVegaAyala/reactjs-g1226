import type { Metadata } from "next";
import "./(publico)/globals.css";

export const metadata: Metadata = {
  title: "Página no encontrada | ATS",
};

export default function NoEncontradaGlobal() {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="flex min-h-full flex-col items-center justify-center px-6 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">Página no encontrada</h1>
        <p className="mt-3 text-foreground/70">La dirección no existe o cambió de lugar.</p>
        {/* Esta página se sirve sin layout: un enlace normal carga el sitio completo. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="mt-6 font-medium underline underline-offset-4">
          Ver ofertas de trabajo
        </a>
      </body>
    </html>
  );
}
