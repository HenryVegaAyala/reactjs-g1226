import Link from "next/link";
import { Etiqueta } from "@/shared/ui/etiqueta";
import { Tarjeta } from "@/shared/ui/tarjeta";
import { MODALIDADES, formatearFecha, formatearSueldo } from "../../formato";
import type { Oferta } from "../../types";

interface Props {
  oferta: Oferta;
  /** Control al pie de la tarjeta, por encima del enlace que la cubre. */
  accion?: React.ReactNode;
}

export function TarjetaOferta({ oferta, accion }: Props) {
  return (
    <Tarjeta>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <h2 className="min-w-0 text-lg font-semibold wrap-anywhere">
          {/* `after` extiende el enlace a toda la tarjeta. */}
          <Link href={`/trabajos/${oferta.id}`} className="after:absolute after:inset-0">
            {oferta.title}
          </Link>
        </h2>
        <Etiqueta>{MODALIDADES[oferta.workMode]}</Etiqueta>
      </div>
      <p className="mt-1 text-foreground/70 wrap-anywhere">
        {oferta.company}, {oferta.location}
      </p>
      <div className="mt-4 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm">
        <p className="font-medium">{formatearSueldo(oferta)}</p>
        {oferta.publishedAt && (
          <p className="text-foreground/70">Publicada el {formatearFecha(oferta.publishedAt)}</p>
        )}
      </div>
      {accion && <div className="relative z-10 mt-4 w-fit">{accion}</div>}
    </Tarjeta>
  );
}
