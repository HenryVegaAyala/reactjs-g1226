"use client";

import { useEffect, useState } from "react";

const RUTA = "/api/visitas";
const formato = new Intl.NumberFormat("es-PE");

/** Una visita por carga de página: volver a la portada desde otra ruta no suma otra. */
let visitaRegistrada = false;

export function ContadorVisitas() {
  const [total, setTotal] = useState<number | null>(null);

  useEffect(() => {
    if (!visitaRegistrada) {
      visitaRegistrada = true;
      fetch(RUTA, { method: "POST" }).catch(console.error);
    }

    // Si se corta la conexión, el navegador la reintenta solo.
    const eventos = new EventSource(RUTA);
    eventos.onmessage = ({ data }) => setTotal(Number(data));
    return () => eventos.close();
  }, []);

  // El espacio se reserva desde el principio para que la página no salte.
  return (
    <p className={`mt-6 text-foreground/70 ${total === null ? "invisible" : ""}`}>
      <span className="font-semibold text-foreground tabular-nums">
        {formato.format(total ?? 0)}
      </span>{" "}
      {total === 1 ? "visita" : "visitas"} en tiempo real
    </p>
  );
}
