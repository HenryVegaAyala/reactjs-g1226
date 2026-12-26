import { connection } from "next/server";
import { escucharVisitas, registrarVisita } from "@/features/visitas/contador";
import { responderEventos } from "@/shared/lib/eventos";

/** Suma una visita. */
export async function POST() {
  registrarVisita();
  return new Response(null, { status: 204 });
}

/** Envía el total y sus cambios como Server-Sent Events. */
export async function GET() {
  await connection();
  return responderEventos((enviar) => escucharVisitas((total) => enviar(String(total))));
}
