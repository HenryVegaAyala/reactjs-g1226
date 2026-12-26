import "server-only";

type Oyente = (total: number) => void;

interface Contador {
  total: number;
  oyentes: Set<Oyente>;
}

/**
 * Vive en la memoria del proceso: vuelve a cero al reiniciar y no se comparte entre
 * instancias. `globalThis` lo conserva cuando `next dev` recarga este módulo.
 */
const global = globalThis as typeof globalThis & { __contadorVisitas?: Contador };
const contador = (global.__contadorVisitas ??= { total: 0, oyentes: new Set() });

export function registrarVisita() {
  contador.total += 1;
  contador.oyentes.forEach((avisar) => avisar(contador.total));
}

/** Avisa del total actual y de cada cambio. Devuelve la función para dejar de escuchar. */
export function escucharVisitas(oyente: Oyente): () => void {
  contador.oyentes.add(oyente);
  oyente(contador.total);
  return () => {
    contador.oyentes.delete(oyente);
  };
}
