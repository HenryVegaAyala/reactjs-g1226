import { connection } from "next/server";
import { escucharVisitas, registrarVisita } from "@/features/visitas/contador";

const LATIDO_MS = 25_000;

/** Suma una visita. */
export async function POST() {
  registrarVisita();
  return new Response(null, { status: 204 });
}

/** Envía el total y sus cambios como Server-Sent Events. */
export async function GET() {
  await connection();

  const codificador = new TextEncoder();
  let cerrar = () => {};

  const flujo = new ReadableStream<Uint8Array>({
    start(control) {
      const enviar = (texto: string) => control.enqueue(codificador.encode(texto));
      const dejarDeEscuchar = escucharVisitas((total) => enviar(`data: ${total}\n\n`));
      // Los proxies cortan las conexiones sin actividad.
      const latido = setInterval(() => enviar(": latido\n\n"), LATIDO_MS);
      cerrar = () => {
        clearInterval(latido);
        dejarDeEscuchar();
      };
    },
    // Se ejecuta cuando el navegador cierra la conexión.
    cancel: () => cerrar(),
  });

  return new Response(flujo, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      // `no-transform` evita que la compresión retenga los mensajes.
      "Cache-Control": "no-cache, no-transform",
    },
  });
}
