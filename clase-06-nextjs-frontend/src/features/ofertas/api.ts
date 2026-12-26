import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { ErrorApi, llamarApi, type Pagina } from "@/shared/lib/api";
import { esId } from "@/shared/lib/ids";
import { ETIQUETAS } from "./cache";
import type { Oferta } from "./types";

const POR_PAGINA = 10;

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
  cacheTag(ETIQUETAS.trabajos);

  return llamarApi<Pagina<Oferta>>("/jobs", {
    parametros: { status: "published", limit: POR_PAGINA, cursor },
  });
}

async function consultarPublicada(id: string): Promise<Oferta | null> {
  "use cache";
  cacheLife("minutes");
  // La usan el detalle público y los favoritos del postulante.
  cacheTag(ETIQUETAS.trabajos, ETIQUETAS.postulante);

  try {
    const oferta = await llamarApi<Oferta>(`/jobs/${id}`);
    // La API también devuelve borradores y cerradas.
    return oferta.status === "published" ? oferta : null;
  } catch (error) {
    if (error instanceof ErrorApi && error.estado === 404) return null;
    throw error;
  }
}
