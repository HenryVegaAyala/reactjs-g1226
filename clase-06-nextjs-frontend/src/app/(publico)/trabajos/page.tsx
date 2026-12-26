import type { Metadata } from "next";
import { Suspense } from "react";
import { leerFavoritos } from "@/features/favoritos/almacen";
import { BotonFavorito } from "@/features/favoritos/components/publico/boton-favorito";
import { listarOfertasPublicadas } from "@/features/ofertas/api";
import {
  EsqueletoListaOfertas,
  ListaOfertas,
} from "@/features/ofertas/components/publico/lista-ofertas";
import { URL_POSTULANTE } from "@/shared/lib/dominios";

export const metadata: Metadata = {
  title: "Ofertas de trabajo",
};

export default function PaginaTrabajos({ searchParams }: PageProps<"/trabajos">) {
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Ofertas de trabajo</h1>
        <a href={URL_POSTULANTE} className="font-medium underline underline-offset-4">
          Ver mis favoritos
        </a>
      </div>
      <div className="mt-8">
        <Suspense fallback={<EsqueletoListaOfertas />}>
          <Ofertas searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function Ofertas({ searchParams }: Pick<PageProps<"/trabajos">, "searchParams">) {
  const { cursor } = await searchParams;
  // `?cursor=a&cursor=b` llega como lista: se trata como si no hubiera cursor.
  const actual = typeof cursor === "string" ? cursor : undefined;
  const [pagina, favoritos] = await Promise.all([
    listarOfertasPublicadas(actual),
    leerFavoritos(),
  ]);
  return (
    <ListaOfertas
      pagina={pagina}
      esPrimeraPagina={!actual}
      accion={({ id, title }) => (
        <BotonFavorito id={id} titulo={title} esFavorita={favoritos.includes(id)} />
      )}
    />
  );
}
