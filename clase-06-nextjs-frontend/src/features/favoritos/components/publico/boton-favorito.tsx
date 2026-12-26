"use client";

import { useOptimistic, useState, useTransition } from "react";
import { marcarFavorito } from "../../actions";

interface Props {
  id: string;
  titulo: string;
  esFavorita: boolean;
}

export function BotonFavorito({ id, titulo, esFavorita }: Props) {
  const [marcada, setMarcada] = useOptimistic(esFavorita);
  const [error, setError] = useState<string | null>(null);
  const [pendiente, iniciar] = useTransition();

  function alternar() {
    if (pendiente) return;
    iniciar(async () => {
      setMarcada(!marcada);
      let mensaje: string | null;
      try {
        mensaje = await marcarFavorito(id, !marcada);
      } catch {
        mensaje = "No pudimos guardar el cambio. Inténtalo de nuevo.";
      }
      iniciar(() => setError(mensaje));
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      <button
        type="button"
        onClick={alternar}
        aria-label={`${marcada ? "Quitar de favoritos" : "Agregar a favoritos"}: ${titulo}`}
        className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-foreground/20 px-3 py-1.5 font-medium transition-colors hover:bg-foreground/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className={`size-4 stroke-current stroke-2 ${marcada ? "fill-current text-red-600 dark:text-red-400" : "fill-none"}`}
        >
          <path
            strokeLinejoin="round"
            d="M12 20.5 4.2 12.9a5 5 0 0 1 7.1-7.1l.7.7.7-.7a5 5 0 0 1 7.1 7.1Z"
          />
        </svg>
        {marcada ? "Quitar de favoritos" : "Agregar a favoritos"}
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
