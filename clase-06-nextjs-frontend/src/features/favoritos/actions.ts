"use server";

import { esId } from "@/shared/lib/ids";
import { MAXIMO_FAVORITOS, guardarFavoritos, leerFavoritos } from "./almacen";

/** Agrega o quita una oferta. Devuelve un mensaje si no se pudo. */
export async function marcarFavorito(id: string, favorita: boolean): Promise<string | null> {
  if (typeof id !== "string" || !esId(id)) return "La oferta no es válida.";

  const otros = (await leerFavoritos()).filter((guardado) => guardado !== id);
  if (favorita && otros.length >= MAXIMO_FAVORITOS) {
    return `Puedes guardar hasta ${MAXIMO_FAVORITOS} favoritos. Quita alguno para agregar otro.`;
  }

  // Al cambiar la cookie, Next.js vuelve a renderizar la página.
  await guardarFavoritos(favorita ? [id, ...otros] : otros);
  return null;
}
