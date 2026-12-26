"use server";

import { updateTag } from "next/cache";
import { avisarLimpieza } from "./avisos";
import { ETIQUETAS, esAreaCache, type AreaCache } from "./cache";

/**
 * Limpia la caché de las áreas indicadas. Devuelve un mensaje si no se pudo.
 * Pendiente: comprobar aquí el rol de administrador cuando exista la sesión.
 */
export async function limpiarCache(areas: AreaCache[]): Promise<string | null> {
  if (!Array.isArray(areas) || areas.length === 0 || !areas.every(esAreaCache)) {
    return "El área no es válida.";
  }
  areas.forEach((area) => updateTag(ETIQUETAS[area]));
  avisarLimpieza();
  return null;
}
