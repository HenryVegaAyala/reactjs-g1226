import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { RecargarAlLimpiar } from "@/features/ofertas/components/recargar-al-limpiar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "ATS: ofertas de trabajo", template: "%s | ATS" },
  description: "Encuentra ofertas y sigue tus postulaciones",
};

export default function LayoutPublico({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <header className="border-b border-foreground/10">
          <div className="mx-auto w-full max-w-5xl px-6 py-4">
            <Link href="/" className="inline-block">
              <Image
                className="h-8 w-[72px]"
                src="/ats-logo.svg"
                alt="ATS, inicio"
                width={72}
                height={32}
                loading="eager"
              />
            </Link>
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">{children}</main>
        <RecargarAlLimpiar />
      </body>
    </html>
  );
}
