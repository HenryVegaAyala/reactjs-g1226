"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef } from "react";

/** Existe en el sitio público y en el panel del postulante. */
const RUTA = "/ofertas/eventos";

interface Props {
  /** Dirección que se vuelve a pedir, con `&version=` al final. Por defecto, la actual. */
  destino?: string;
}

/**
 * Vuelve a pedir la página cuando se limpia la caché del servidor. También descarta las
 * páginas que este navegador guardaba. No muestra nada.
 */
export function RecargarAlLimpiar({ destino }: Props) {
  const router = useRouter();
  const ultima = useRef<string | null>(null);

  const recibir = useEffectEvent((version: string) => {
    const anterior = ultima.current;
    ultima.current = version;
    // El primer mensaje solo indica desde qué versión se parte.
    if (anterior === null || anterior === version) return;

    if (destino) router.replace(`${destino}&version=${version}`, { scroll: false });
    else router.refresh();
  });

  useEffect(() => {
    let eventos: EventSource | null = null;

    function conectar() {
      eventos ??= new EventSource(RUTA);
      eventos.onmessage = ({ data }) => recibir(data);
    }
    function desconectar() {
      eventos?.close();
      eventos = null;
    }
    // Con HTTP/1.1 el navegador admite 6 conexiones por sitio: las pestañas ocultas liberan
    // la suya y, al volver, la versión indica si hubo una limpieza mientras tanto.
    const alCambiarVisibilidad = () => (document.hidden ? desconectar() : conectar());

    conectar();
    document.addEventListener("visibilitychange", alCambiarVisibilidad);
    return () => {
      document.removeEventListener("visibilitychange", alCambiarVisibilidad);
      desconectar();
    };
  }, []);

  return null;
}
