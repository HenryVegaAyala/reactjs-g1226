/**
 * Dirección del sitio público, sin barra final. Los paneles cuelgan de ella como subdominios.
 * Next.js fija el valor al compilar: si cambia, hay que repetir `pnpm build`.
 */
export const URL_PRINCIPAL = new URL(
  process.env.NEXT_PUBLIC_URL_PRINCIPAL ?? "http://localhost:3000",
).origin;

const principal = new URL(URL_PRINCIPAL);

/** Panel del postulante. */
export const URL_POSTULANTE = `${principal.protocol}//postulante.${principal.host}`;
