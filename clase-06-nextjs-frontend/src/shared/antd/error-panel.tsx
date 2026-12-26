"use client";

import { Button, Result } from "antd";
import { useEffect } from "react";

interface Props {
  error: unknown;
  retry: () => void;
}

/** Contenido de `error.tsx` en los paneles. */
export function ErrorPanel({ error, retry }: Props) {
  useEffect(() => console.error(error), [error]);

  return (
    <Result
      status="error"
      title="No pudimos cargar esta página"
      subTitle="Inténtalo de nuevo en unos minutos."
      extra={
        <Button type="primary" onClick={retry}>
          Reintentar
        </Button>
      }
    />
  );
}
