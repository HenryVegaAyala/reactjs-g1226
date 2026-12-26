import { NextResponse } from "next/server";
import { URL_PRINCIPAL } from "@/shared/lib/dominios";

/**
 * Pide los favoritos al sitio público, que los devuelve en `/?favoritos=`. No se redirige
 * desde `proxy.ts` porque allí Next.js confunde el dominio principal con el del panel y
 * deja la dirección relativa.
 */
export function GET() {
  return NextResponse.redirect(`${URL_PRINCIPAL}/favoritos/panel`);
}
