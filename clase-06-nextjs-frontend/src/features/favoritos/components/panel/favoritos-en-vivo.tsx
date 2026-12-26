"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent } from "react";

interface Props {
  /** Lista que muestra la página, tal como llega en `?favoritos=`. */
  favoritos: string;
  canal: string;
}

/** Vuelve a cargar la lista del panel cuando cambia en el sitio público. */
export function FavoritosEnVivo({ favoritos, canal }: Props) {
  const router = useRouter();

  const actualizar = useEffectEvent((nuevos: string) => {
    if (nuevos === favoritos) return;
    router.replace(`/?${new URLSearchParams({ favoritos: nuevos, canal })}`, { scroll: false });
  });

  useEffect(() => {
    // Si se corta la conexión, el navegador la reintenta solo.
    const eventos = new EventSource(`/favoritos/eventos?${new URLSearchParams({ canal })}`);
    eventos.onmessage = ({ data }) => actualizar(data);
    return () => eventos.close();
  }, [canal]);

  return null;
}
