"use client";

import { useEffect } from "react";
import { Boton } from "@/shared/ui/boton";

interface Props {
  error: unknown;
  retry: () => void;
}

export default function ErrorPublico({ error, retry }: Props) {
  useEffect(() => console.error(error), [error]);

  return (
    <div role="alert">
      <h1 className="text-3xl font-semibold tracking-tight">No pudimos cargar esta página</h1>
      <p className="mt-3 mb-6 text-foreground/70">Inténtalo de nuevo en unos minutos.</p>
      <Boton onClick={retry}>Reintentar</Boton>
    </div>
  );
}
