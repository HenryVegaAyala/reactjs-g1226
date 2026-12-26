"use client";

import { Alert, Button, Flex, Typography } from "antd";
import { useState, useSyncExternalStore, useTransition } from "react";
import { limpiarCache } from "../../actions";
import { AREAS_CACHE, type AreaCache } from "../../cache";

const OPCIONES: { texto: string; areas: AreaCache[] }[] = [
  { texto: "Limpiar postulante", areas: ["postulante"] },
  { texto: "Limpiar trabajos", areas: ["trabajos"] },
  { texto: "Limpiar todo", areas: AREAS_CACHE },
];

const sinSuscripcion = () => () => {};

interface Resultado {
  tipo: "success" | "error";
  mensaje: string;
}

export function LimpiarCache() {
  // Hasta que React carga, un clic se perdería sin avisar: los botones llegan desactivados.
  const listo = useSyncExternalStore(sinSuscripcion, () => true, () => false);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [enCurso, setEnCurso] = useState<string | null>(null);
  const [pendiente, iniciar] = useTransition();

  function limpiar({ texto, areas }: (typeof OPCIONES)[number]) {
    setEnCurso(texto);
    setResultado(null);
    iniciar(async () => {
      let error: string | null;
      try {
        error = await limpiarCache(areas);
      } catch {
        error = "No pudimos limpiar la caché. Inténtalo de nuevo.";
      }
      iniciar(() =>
        setResultado(
          error
            ? { tipo: "error", mensaje: error }
            : { tipo: "success", mensaje: `Caché limpia: ${areas.join(" y ")}.` },
        ),
      );
    });
  }

  return (
    <Flex vertical gap={16}>
      <Typography.Text type="secondary">
        Las páginas abiertas en cualquier navegador se actualizan solas. Limpiar trabajos incluye
        las ofertas que ve el postulante.
      </Typography.Text>
      <Flex wrap gap={12}>
        {OPCIONES.map((opcion) => (
          <Button
            key={opcion.texto}
            loading={pendiente && enCurso === opcion.texto}
            disabled={!listo || pendiente}
            onClick={() => limpiar(opcion)}
          >
            {opcion.texto}
          </Button>
        ))}
      </Flex>
      {resultado && <Alert type={resultado.tipo} title={resultado.mensaje} showIcon />}
    </Flex>
  );
}
