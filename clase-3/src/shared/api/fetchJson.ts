 import { API_BASE, ApiError } from "./http";

interface OpcionesFetch {
  params?: Record<string, string | number>;
  signal?: AbortSignal;
}

/** Equivalente mínimo de axios.get usando fetch nativo. */
export async function fetchJson<T>(
  ruta: string,
  { params, signal }: OpcionesFetch = {},
): Promise<T> {
  const consulta = params
    ? "?" +
      new URLSearchParams(
        Object.entries(params).map(([k, v]) => [k, String(v)]),
      )
    : "";

  let respuesta: Response;
  try {
    respuesta = await fetch(`${API_BASE}${ruta}${consulta}`, {
      headers: { Accept: "application/json" },
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError")
      throw error;
    throw new ApiError("No hay conexión con el servidor");
  }

  // fetch NO lanza error con 404 o 500: hay que revisarlo a mano
  if (!respuesta.ok) {
    throw new ApiError(
      `Error ${respuesta.status} al consultar la API`,
      respuesta.status,
    );
  }
  return (await respuesta.json()) as T;
}
