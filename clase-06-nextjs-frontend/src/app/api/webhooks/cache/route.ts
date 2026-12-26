import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { avisarLimpieza } from "@/features/ofertas/avisos";
import { AREAS_CACHE, ETIQUETAS, esAreaCache } from "@/features/ofertas/cache";

/**
 * Limpia la caché desde otro sistema. Pide `Authorization: Bearer <WEBHOOK_SECRET>` y un
 * cuerpo `{ "areas": ["postulante", "trabajos"] }`.
 */
export async function POST(request: Request) {
  const secreto = process.env.WEBHOOK_SECRET;
  if (!secreto) {
    console.error("Falta la variable WEBHOOK_SECRET en .env.local");
    return responderError(503, "El webhook no está configurado.");
  }
  if (!sonIguales(request.headers.get("authorization") ?? "", `Bearer ${secreto}`)) {
    return responderError(401, "No autorizado.");
  }

  const cuerpo: unknown = await request.json().catch(() => null);
  const areas = cuerpo && typeof cuerpo === "object" && "areas" in cuerpo ? cuerpo.areas : null;
  if (!Array.isArray(areas) || areas.length === 0 || !areas.every(esAreaCache)) {
    return responderError(400, `"areas" debe ser una lista con: ${AREAS_CACHE.join(", ")}.`);
  }

  // `updateTag` solo existe en Server Actions; `expire: 0` tampoco sirve datos antiguos.
  areas.forEach((area) => revalidateTag(ETIQUETAS[area], { expire: 0 }));
  avisarLimpieza();
  return Response.json({ limpiadas: areas });
}

const responderError = (status: number, error: string) => Response.json({ error }, { status });

/** Compara en tiempo constante para no revelar el secreto por lo que tarda la respuesta. */
function sonIguales(a: string, b: string): boolean {
  const resumir = (texto: string) => createHash("sha256").update(texto).digest();
  return timingSafeEqual(resumir(a), resumir(b));
}
