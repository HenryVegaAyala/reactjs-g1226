import type { Metadata } from "next";
import { Suspense } from "react";
import { listarOfertasPublicadas } from "@/features/ofertas/api";
import {
  EsqueletoListaOfertas,
  ListaOfertas,
} from "@/features/ofertas/components/publico/lista-ofertas";

export const metadata: Metadata = {
  title: "Ofertas de trabajo",
};

export default function PaginaTrabajos({ searchParams }: PageProps<"/trabajos">) {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">Ofertas de trabajo</h1>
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
  const pagina = await listarOfertasPublicadas(actual);
  return <ListaOfertas pagina={pagina} esPrimeraPagina={!actual} />;
}
