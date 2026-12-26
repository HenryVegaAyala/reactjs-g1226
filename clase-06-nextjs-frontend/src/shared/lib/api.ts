import "server-only";

const TIEMPO_MAXIMO_MS = 10_000;

const MENSAJES: Record<number, string> = {
  400: "Los datos enviados no son válidos.",
  404: "No se encontró lo que buscas.",
  409: "La operación entra en conflicto con el estado actual.",
  503: "El servicio no está disponible. Inténtalo de nuevo en unos minutos.",
};

/**
 * Error de la API. `message` está en español y se puede mostrar; `detalles` trae los
 * mensajes originales del backend, en inglés.
 *
 * Una función con `'use cache'` no conserva la clase al propagar el error: los estados
 * esperados, como el 404, se capturan dentro de ella.
 */
export class ErrorApi extends Error {
  readonly estado: number;
  readonly detalles: string[];

  constructor(estado: number, detalles: string[] = [], causa?: unknown) {
    super(MENSAJES[estado] ?? "Ocurrió un error inesperado.", { cause: causa });
    this.name = "ErrorApi";
    this.estado = estado;
    this.detalles = detalles;
  }
}

/** Respuesta de las listas. `nextCursor` es `null` en la última página. */
export interface Pagina<T> {
  items: T[];
  nextCursor: string | null;
}

interface Opciones {
  metodo?: "GET" | "POST" | "PATCH" | "DELETE";
  /** Los valores `undefined` se omiten. */
  parametros?: Record<string, string | number | undefined>;
  cuerpo?: unknown;
}

/** Llama a la API NestJS. Lanza `ErrorApi` si falla la conexión o la respuesta no es 2xx. */
export async function llamarApi<T>(
  ruta: `/${string}`,
  { metodo = "GET", parametros = {}, cuerpo }: Opciones = {},
): Promise<T> {
  const base = process.env.API_URL;
  if (!base) throw new Error("Falta la variable API_URL en .env.local");

  const url = new URL(ruta, base);
  for (const [clave, valor] of Object.entries(parametros)) {
    if (valor !== undefined) url.searchParams.set(clave, String(valor));
  }

  let respuesta: Response;
  let texto: string;
  try {
    respuesta = await fetch(url, {
      method: metodo,
      headers: cuerpo === undefined ? undefined : { "Content-Type": "application/json" },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      signal: AbortSignal.timeout(TIEMPO_MAXIMO_MS),
    });
    texto = await respuesta.text();
  } catch (error) {
    throw new ErrorApi(503, [], error);
  }

  if (!respuesta.ok) throw new ErrorApi(respuesta.status, leerDetalles(texto));
  // Las eliminaciones responden 204, sin cuerpo.
  return (texto ? JSON.parse(texto) : undefined) as T;
}

/** NestJS responde `{ message: string | string[] }`; un proxy intermedio puede no hacerlo. */
function leerDetalles(texto: string): string[] {
  try {
    const { message } = JSON.parse(texto) as { message?: string | string[] };
    return message === undefined ? [] : [message].flat();
  } catch {
    return [];
  }
}
