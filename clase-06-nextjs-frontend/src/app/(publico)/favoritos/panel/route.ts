import { NextResponse } from "next/server";
import { escribirIds, leerFavoritos, obtenerCanal } from "@/features/favoritos/almacen";
import { URL_POSTULANTE } from "@/shared/lib/dominios";

/**
 * Lleva los favoritos al panel, que está en otro dominio y no recibe la cookie: los
 * navegadores no permiten compartirla entre `localhost` y sus subdominios. El canal le
 * permite enterarse de los cambios posteriores.
 */
export async function GET() {
  const destino = new URL(URL_POSTULANTE);
  destino.searchParams.set("favoritos", escribirIds(await leerFavoritos()));
  destino.searchParams.set("canal", await obtenerCanal());
  return NextResponse.redirect(destino);
}
