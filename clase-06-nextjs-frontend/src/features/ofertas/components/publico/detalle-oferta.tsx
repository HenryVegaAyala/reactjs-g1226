import { Esqueleto } from "@/shared/ui/esqueleto";
import { Etiqueta } from "@/shared/ui/etiqueta";
import { MODALIDADES, formatearFecha, formatearSueldo } from "../../formato";
import type { Oferta } from "../../types";

export function DetalleOferta({ oferta }: { oferta: Oferta }) {
  return (
    <article className="max-w-2xl wrap-anywhere">
      <h1 className="text-3xl font-semibold tracking-tight text-balance">{oferta.title}</h1>
      <p className="mt-2 text-lg text-foreground/70">
        {oferta.company}, {oferta.location}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Etiqueta>{MODALIDADES[oferta.workMode]}</Etiqueta>
        <p className="font-medium">{formatearSueldo(oferta)}</p>
      </div>

      <h2 className="mt-10 text-xl font-semibold">Descripción</h2>
      <p className="mt-3 leading-7 whitespace-pre-line">{oferta.description}</p>

      {oferta.requirements.length > 0 && (
        <>
          <h2 className="mt-8 text-xl font-semibold">Requisitos</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 leading-7">
            {oferta.requirements.map((requisito, indice) => (
              <li key={indice}>{requisito}</li>
            ))}
          </ul>
        </>
      )}

      {oferta.publishedAt && (
        <p className="mt-10 text-sm text-foreground/70">
          Publicada el {formatearFecha(oferta.publishedAt)}
        </p>
      )}
    </article>
  );
}

export function EsqueletoDetalleOferta() {
  return (
    <div role="status" className="max-w-2xl">
      <span className="sr-only">Cargando oferta…</span>
      <Esqueleto className="h-9 w-3/4" />
      <Esqueleto className="mt-3 h-6 w-1/2" />
      <Esqueleto className="mt-10 h-48" />
    </div>
  );
}
