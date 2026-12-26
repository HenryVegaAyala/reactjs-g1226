import "server-only";

import { after } from "next/server";

type Oyente = (version: string) => void;

interface Avisos {
  /** Cambia con cada limpieza: quien se reconecta sabe si se perdió alguna. */
  version: string;
  oyentes: Set<Oyente>;
}

/**
 * Vive en la memoria del proceso: no se comparte entre instancias. `globalThis` lo conserva
 * cuando `next dev` recarga este módulo.
 */
const global = globalThis as typeof globalThis & { __avisosOfertas?: Avisos };
const avisos: Avisos = (global.__avisosOfertas ??= { version: "0", oyentes: new Set() });

/**
 * Avisa a las páginas abiertas de que la caché se limpió. Espera a que termine la petición:
 * Next.js invalida las etiquetas al final, y antes volverían a recibir los datos antiguos.
 */
export function avisarLimpieza() {
  after(() => {
    avisos.version = String(Date.now());
    avisos.oyentes.forEach((avisar) => avisar(avisos.version));
  });
}

/** Envía la versión actual y cada cambio. Devuelve la función para dejar de escuchar. */
export function escucharLimpiezas(oyente: Oyente): () => void {
  avisos.oyentes.add(oyente);
  oyente(avisos.version);
  return () => {
    avisos.oyentes.delete(oyente);
  };
}
