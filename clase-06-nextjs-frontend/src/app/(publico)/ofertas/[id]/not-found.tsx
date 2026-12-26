import { BotonEnlace } from "@/shared/ui/boton";

export default function NoEncontrada() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">No encontramos esta oferta</h1>
      <p className="mt-3 mb-6 text-foreground/70">Es posible que ya no esté publicada.</p>
      <BotonEnlace href="/trabajos">Ver ofertas de trabajo</BotonEnlace>
    </>
  );
}
