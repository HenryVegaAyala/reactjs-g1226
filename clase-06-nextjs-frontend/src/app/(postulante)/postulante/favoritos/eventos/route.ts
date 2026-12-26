import type { NextRequest } from "next/server";
import { escucharFavoritos, esCanal } from "@/features/favoritos/canales";
import { responderEventos } from "@/shared/lib/eventos";

/** Envía la lista de favoritos cada vez que cambia, como Server-Sent Events. */
export function GET(request: NextRequest) {
  const canal = request.nextUrl.searchParams.get("canal");
  if (!esCanal(canal)) return new Response("Canal no válido", { status: 400 });

  return responderEventos((enviar) => escucharFavoritos(canal, enviar));
}
