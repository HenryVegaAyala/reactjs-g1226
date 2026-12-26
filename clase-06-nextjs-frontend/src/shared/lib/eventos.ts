import "server-only";

const LATIDO_MS = 25_000;

/**
 * Responde con Server-Sent Events. `escuchar` recibe la función que envía cada mensaje y
 * devuelve la que cancela la suscripción.
 */
export function responderEventos(escuchar: (enviar: (dato: string) => void) => () => void) {
  const codificador = new TextEncoder();
  let cerrar = () => {};

  const flujo = new ReadableStream<Uint8Array>({
    start(control) {
      const escribir = (texto: string) => control.enqueue(codificador.encode(texto));
      // Sin un primer envío, la conexión no se abre hasta que haya un mensaje.
      escribir(": conectado\n\n");
      const dejarDeEscuchar = escuchar((dato) => escribir(`data: ${dato}\n\n`));
      // Los proxies cortan las conexiones sin actividad.
      const latido = setInterval(() => escribir(": latido\n\n"), LATIDO_MS);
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
