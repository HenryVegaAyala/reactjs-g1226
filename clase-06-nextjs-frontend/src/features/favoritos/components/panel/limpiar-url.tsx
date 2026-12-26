"use client";

import { useEffect } from "react";

/**
 * Quita `?favoritos=` de la barra cada vez que llega una lista: así, al recargar, el panel
 * pide la actual.
 */
export function LimpiarUrl({ favoritos }: { favoritos: string }) {
  useEffect(() => window.history.replaceState(null, "", window.location.pathname), [favoritos]);
  return null;
}
