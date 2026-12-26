/**
 * Áreas cuya caché se puede limpiar y la etiqueta (`cacheTag`) de cada una.
 * Este archivo no lleva `server-only`: también lo usan los botones del panel.
 */
export const ETIQUETAS = {
  /** Todas las ofertas: portada, lista y detalle. */
  trabajos: "ofertas",
  /** Las ofertas consultadas una a una, que forman "Mis favoritos". */
  postulante: "ofertas-postulante",
} as const;

export type AreaCache = keyof typeof ETIQUETAS;

export const AREAS_CACHE = Object.keys(ETIQUETAS) as AreaCache[];

/** El valor llega del navegador o de un webhook. */
export const esAreaCache = (valor: unknown): valor is AreaCache =>
  AREAS_CACHE.some((area) => area === valor);
