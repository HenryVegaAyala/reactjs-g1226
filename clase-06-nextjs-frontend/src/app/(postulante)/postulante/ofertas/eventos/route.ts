import { connection } from "next/server";
import { escucharLimpiezas } from "@/features/ofertas/avisos";
import { responderEventos } from "@/shared/lib/eventos";

/** Avisa de cada limpieza de la caché, como Server-Sent Events. */
export async function GET() {
  await connection();
  return responderEventos(escucharLimpiezas);
}
