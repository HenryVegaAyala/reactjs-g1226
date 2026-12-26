import { connection } from "next/server";
import { Suspense } from "react";
import { listarOfertasPublicadas } from "@/features/ofertas/api";
import {
  EsqueletoOfertasRecientes,
  OfertasRecientes,
} from "@/features/ofertas/components/publico/ofertas-recientes";
import { ContadorVisitas } from "@/features/visitas/components/publico/contador-visitas";
import { BotonEnlace } from "@/shared/ui/boton";

const RECIENTES = 4;

export default function PaginaInicio() {
  return (
    <>
      <section className="pt-4 pb-16 sm:pt-12 sm:pb-24">
        <h1 className="max-w-4xl text-5xl leading-[1.02] font-semibold tracking-tighter text-balance sm:text-7xl">
          Encuentra trabajo con los datos claros
        </h1>
        <p className="mt-6 mb-8 max-w-xl text-lg leading-8 text-foreground/70">
          Compara empresa, ubicación, modalidad y sueldo desde la lista, antes de abrir cada oferta.
        </p>
        <BotonEnlace href="/trabajos">Ver ofertas de trabajo</BotonEnlace>
        <ContadorVisitas />
      </section>
      <Suspense fallback={<EsqueletoOfertasRecientes cantidad={RECIENTES} />}>
        <Recientes />
      </Suspense>
    </>
  );
}

async function Recientes() {
  // Se consulta al recibir la visita: compilar no depende de que la API esté disponible.
  await connection();
  const ofertas = await obtenerRecientes();
  return ofertas.length > 0 ? <OfertasRecientes ofertas={ofertas} /> : null;
}

/** Si la API falla, la portada se muestra sin esta sección. */
async function obtenerRecientes() {
  try {
    return (await listarOfertasPublicadas()).items.slice(0, RECIENTES);
  } catch (error) {
    console.error(error);
    return [];
  }
}
