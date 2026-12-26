import Link from "next/link";
import type { Pagina } from "@/shared/lib/api";
import { BotonEnlace } from "@/shared/ui/boton";
import { Esqueleto } from "@/shared/ui/esqueleto";
import type { Oferta } from "../../types";
import { TarjetaOferta } from "./tarjeta-oferta";

interface Props {
  pagina: Pagina<Oferta>;
  esPrimeraPagina: boolean;
  /** Control que lleva cada tarjeta. */
  accion?: (oferta: Oferta) => React.ReactNode;
}

export function ListaOfertas({
  pagina: { items, nextCursor },
  esPrimeraPagina,
  accion,
}: Props) {
  return (
    <>
      {items.length > 0 ? (
        <ul className="grid gap-4">
          {items.map((oferta) => (
            <li key={oferta.id}>
              <TarjetaOferta oferta={oferta} accion={accion?.(oferta)} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-foreground/70">
          {esPrimeraPagina
            ? "No hay ofertas publicadas por ahora. Vuelve a visitarnos pronto."
            : "No hay más ofertas."}
        </p>
      )}

      {(nextCursor || !esPrimeraPagina) && (
        <nav aria-label="Páginas de ofertas" className="mt-8 flex flex-wrap items-center gap-6">
          {nextCursor && (
            <BotonEnlace href={{ pathname: "/trabajos", query: { cursor: nextCursor } }}>
              Ver más ofertas
            </BotonEnlace>
          )}
          {!esPrimeraPagina && (
            <Link href="/trabajos" className="font-medium underline underline-offset-4">
              Volver a las más recientes
            </Link>
          )}
        </nav>
      )}
    </>
  );
}

export function EsqueletoListaOfertas() {
  return (
    <div role="status">
      <span className="sr-only">Cargando ofertas…</span>
      <div className="grid gap-4">
        {[1, 2, 3].map((n) => (
          <Esqueleto key={n} className="h-47" />
        ))}
      </div>
    </div>
  );
}
