import "server-only";

import { cookies } from "next/headers";
import { URL_PRINCIPAL } from "@/shared/lib/dominios";
import { esId } from "@/shared/lib/ids";
import { esCanal, publicarFavoritos } from "./canales";

/**
 * Los favoritos se guardan en una cookie del sitio público, una por navegador. No van en
 * `'use cache'`: esa caché es común a todos los visitantes y puede vaciarse en cualquier
 * momento. Lo que sí se cachea son las ofertas a las que apuntan.
 */
const COOKIE = "favoritos";
/** Identifica a este navegador ante el panel. Es secreto: quien lo tenga ve la lista. */
const COOKIE_CANAL = "favoritos_canal";
const UN_ANIO_S = 60 * 60 * 24 * 365;
const SEPARADOR = ".";

const OPCIONES = {
  maxAge: UN_ANIO_S,
  httpOnly: true,
  sameSite: "lax",
  secure: URL_PRINCIPAL.startsWith("https:"),
} as const;

/** Una cookie admite unos 4 KB y cada id ocupa 25 bytes. */
export const MAXIMO_FAVORITOS = 50;

/** El texto llega del navegador: se descarta lo que no sea un id y lo repetido. */
export function leerIds(texto = ""): string[] {
  return [...new Set(texto.split(SEPARADOR).filter(esId))].slice(0, MAXIMO_FAVORITOS);
}

export const escribirIds = (ids: string[]) => ids.join(SEPARADOR);

/** Ids de las ofertas favoritas, de la más reciente a la más antigua. */
export async function leerFavoritos(): Promise<string[]> {
  return leerIds((await cookies()).get(COOKIE)?.value);
}

/**
 * Guarda la lista y avisa al panel, si se abrió alguna vez. Solo se puede llamar desde una
 * acción o un route handler.
 */
export async function guardarFavoritos(ids: string[]) {
  const galletas = await cookies();
  const texto = escribirIds(ids);
  galletas.set(COOKIE, texto, OPCIONES);

  const canal = galletas.get(COOKIE_CANAL)?.value;
  if (esCanal(canal)) publicarFavoritos(canal, texto);
}

/** Canal de este navegador; lo crea si no existe. Solo desde una acción o un route handler. */
export async function obtenerCanal(): Promise<string> {
  const galletas = await cookies();
  const guardado = galletas.get(COOKIE_CANAL)?.value;
  const canal = esCanal(guardado) ? guardado : crypto.randomUUID();
  galletas.set(COOKIE_CANAL, canal, OPCIONES);
  return canal;
}
