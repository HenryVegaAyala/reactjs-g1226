import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { ErrorApi, llamarApi, type Pagina } from "@/shared/lib/api";
import type { Oferta } from "./types";

/** Las acciones que cambian ofertas invalidan esta etiqueta. */
export const ETIQUETA_OFERTAS = "ofertas";

const POR_PAGINA = 10;

/** `id` y `cursor` llegan de la URL: solo se envían a la API si son un ObjectId. */
const esId = (valor: string) => /^[0-9a-f]{24}$/i.test(valor);

/** Ofertas publicadas, de la más nueva a la más antigua. Un cursor inválido se ignora. */
export async function listarOfertasPublicadas(cursor?: string): Promise<Pagina<Oferta>> {
  return consultarPublicadas(cursor && esId(cursor) ? cursor : undefined);
}

/** Devuelve `null` si la oferta no existe o no está publicada. */
export async function obtenerOfertaPublicada(id: string): Promise<Oferta | null> {
  return esId(id) ? consultarPublicada(id) : null;
}

async function consultarPublicadas(cursor?: string): Promise<Pagina<Oferta>> {
  "use cache";
  cacheLife("minutes");
  cacheTag(ETIQUETA_OFERTAS);

  return llamarApi<Pagina<Oferta>>("/jobs", {
    parametros: { status: "published", limit: POR_PAGINA, cursor },
  });
}

async function consultarPublicada(id: string): Promise<Oferta | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(ETIQUETA_OFERTAS);

  try {
    const oferta = await llamarApi<Oferta>(`/jobs/${id}`);
    // La API también devuelve borradores y cerradas.
    return oferta.status === "published" ? oferta : null;
  } catch (error) {
    if (error instanceof ErrorApi && error.estado === 404) return null;
    throw error;
  }
}
