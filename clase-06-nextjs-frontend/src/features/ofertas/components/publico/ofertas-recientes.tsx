import Link from "next/link";
import { Esqueleto } from "@/shared/ui/esqueleto";
import { MODALIDADES, formatearSueldo } from "../../formato";
import type { Oferta } from "../../types";

/** Últimas ofertas de la portada, con el puesto en grande. */
export function OfertasRecientes({ ofertas }: { ofertas: Oferta[] }) {
  return (
    <section aria-labelledby="ofertas-recientes">
      <h2 id="ofertas-recientes" className="text-xl font-semibold">
        Publicadas recientemente
      </h2>
      <ul className="mt-4 divide-y divide-foreground/15">
        {ofertas.map((oferta) => (
          <li key={oferta.id}>
            <Link
              href={`/trabajos/${oferta.id}`}
              className="group grid gap-x-8 gap-y-2 py-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground sm:grid-cols-[1fr_auto] sm:items-end"
            >
              <span className="min-w-0 wrap-anywhere">
                <span className="block text-2xl font-semibold tracking-tight group-hover:text-blue-600 sm:text-3xl dark:group-hover:text-blue-400">
                  {oferta.title}
                </span>
                <span className="mt-1 block text-foreground/70">
                  {oferta.company}, {oferta.location}
                </span>
              </span>
              <span className="flex flex-wrap gap-x-4 sm:block sm:text-right">
                <span className="block font-medium">{formatearSueldo(oferta)}</span>
                <span className="block text-foreground/70">{MODALIDADES[oferta.workMode]}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function EsqueletoOfertasRecientes({ cantidad }: { cantidad: number }) {
  return (
    <div role="status">
      <span className="sr-only">Cargando ofertas…</span>
      <Esqueleto className="h-7 w-64" />
      <div className="mt-8 grid gap-6">
        {Array.from({ length: cantidad }, (_, indice) => (
          <Esqueleto key={indice} className="h-20" />
        ))}
      </div>
    </div>
  );
}
