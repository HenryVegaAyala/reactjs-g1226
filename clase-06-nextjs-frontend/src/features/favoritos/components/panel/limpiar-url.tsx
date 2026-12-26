"use client";

import { useEffect } from "react";

interface Props {
  favoritos: string;
  /** Cambia cuando se vuelve a pedir la misma lista. */
  version?: string;
}

/**
 * Quita `?favoritos=` de la barra cada vez que llega una lista: así, al recargar, el panel
 * pide la actual.
 */
export function LimpiarUrl({ favoritos, version }: Props) {
  useEffect(
    () => window.history.replaceState(null, "", window.location.pathname),
    [favoritos, version],
  );
  return null;
}
