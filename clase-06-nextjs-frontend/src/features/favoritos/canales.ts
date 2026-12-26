import "server-only";

type Oyente = (favoritos: string) => void;

interface Canales {
  /** Última lista publicada en cada canal, para quien se conecta o reconecta tarde. */
  ultimas: Map<string, string>;
  oyentes: Map<string, Set<Oyente>>;
}

const MAXIMO_ULTIMAS = 1000;

/**
 * Un canal por navegador, en la memoria del proceso: no se comparte entre instancias.
 * `globalThis` lo conserva cuando `next dev` recarga este módulo.
 */
const global = globalThis as typeof globalThis & { __canalesFavoritos?: Canales };
const { ultimas, oyentes }: Canales = (global.__canalesFavoritos ??= {
  ultimas: new Map(),
  oyentes: new Map(),
});

/** El canal llega de la URL o de una cookie: solo se usa si es un UUID. */
export const esCanal = (valor: unknown): valor is string =>
  typeof valor === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(valor);

export function publicarFavoritos(canal: string, favoritos: string) {
  // Se vuelve a insertar para que el primero del mapa sea siempre el más antiguo.
  ultimas.delete(canal);
  ultimas.set(canal, favoritos);
  if (ultimas.size > MAXIMO_ULTIMAS) ultimas.delete(ultimas.keys().next().value!);

  oyentes.get(canal)?.forEach((avisar) => avisar(favoritos));
}

/** Avisa de la última lista, si la hay, y de cada cambio. Devuelve cómo dejar de escuchar. */
export function escucharFavoritos(canal: string, oyente: Oyente): () => void {
  const delCanal = oyentes.get(canal) ?? new Set<Oyente>();
  oyentes.set(canal, delCanal.add(oyente));

  const ultima = ultimas.get(canal);
  if (ultima !== undefined) oyente(ultima);

  return () => {
    delCanal.delete(oyente);
    if (delCanal.size === 0) oyentes.delete(canal);
  };
}
