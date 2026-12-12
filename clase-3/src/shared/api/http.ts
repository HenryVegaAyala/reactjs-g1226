import axios from "axios";

export class ApiError extends Error {
  readonly status: number | undefined;

  constructor(mensaje: string, status?: number) {
    super(mensaje);
    this.name = "ApiError";
    this.status = status;
  }
}

export const API_BASE = import.meta.env.VITE_API_BASE || "/coursera";

export const http = axios.create({
  baseURL: API_BASE,
  timeout: 10_000,
  headers: { Accept: "application/json" },
});

http.interceptors.response.use(
  (respuesta) => respuesta,
  (error: unknown) => {
    // Una cancelación (AbortController) no es un error de la app
    if (axios.isCancel(error)) return Promise.reject(error);

    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      let mensaje = "No se pudo completar la solicitud";
      if (error.code === "ECONNABORTED")
        mensaje = "La solicitud tardó demasiado";
      else if (status === 404) mensaje = "No se encontró el recurso";
      else if (status !== undefined && status >= 500)
        mensaje = "El servidor falló, intenta más tarde";
      return Promise.reject(new ApiError(mensaje, status));
    }
    return Promise.reject(error);
  },
);
