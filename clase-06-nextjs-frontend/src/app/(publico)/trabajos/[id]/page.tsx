import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { obtenerOfertaPublicada } from "@/features/ofertas/api";
import {
  DetalleOferta,
  EsqueletoDetalleOferta,
} from "@/features/ofertas/components/publico/detalle-oferta";

type Props = PageProps<"/trabajos/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const oferta = await obtenerOfertaPublicada((await params).id);
  if (!oferta) return { title: "Oferta no encontrada" };
  return {
    title: `${oferta.title} en ${oferta.company}`,
    description: oferta.description.slice(0, 160),
  };
}

export default function PaginaOferta({ params }: Props) {
  return (
    <>
      <Link href="/trabajos" className="mb-8 inline-block font-medium underline underline-offset-4">
        Todas las ofertas
      </Link>
      <Suspense fallback={<EsqueletoDetalleOferta />}>
        <Oferta params={params} />
      </Suspense>
    </>
  );
}

async function Oferta({ params }: Pick<Props, "params">) {
  const oferta = await obtenerOfertaPublicada((await params).id);
  if (!oferta) notFound();
  return <DetalleOferta oferta={oferta} />;
}
