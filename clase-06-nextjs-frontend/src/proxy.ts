import { NextResponse, type NextRequest } from "next/server";
import { URL_PRINCIPAL } from "@/shared/lib/dominios";

const DOMINIO = new URL(URL_PRINCIPAL).hostname;

/** Únicos subdominios válidos y la carpeta de `app` que muestra cada uno. */
const PANELES = new Map([
  [`admin.${DOMINIO}`, "/admin"],
  [`postulante.${DOMINIO}`, "/postulante"],
]);

/** Archivos de `public/` y de metadatos: `/ats-icon.svg`, `/favicon.ico`, `/icons/…`. */
const ARCHIVO = /^\/(?:icons\/)?[^/]+\.\w+$/;

/**
 * Elige el área según el subdominio. Solo enruta: no comprueba la sesión ni los permisos.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const esArchivo = ARCHIVO.test(pathname);
  const cabeceraHost = request.headers.get("host");

  // El optimizador de imágenes pide los archivos de `public/` internamente, sin `Host`.
  if (!cabeceraHost && esArchivo) return NextResponse.next();

  const host = (cabeceraHost ?? "").replace(/:\d+$/, "").toLowerCase();
  const panel = PANELES.get(host);

  if (!panel && host !== DOMINIO) {
    return new NextResponse("Sitio no encontrado", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  if (esArchivo) return NextResponse.next();

  const destino = request.nextUrl.clone();

  // Los favoritos están en una cookie del sitio público: se piden allí y vuelven en la URL.
  if (panel === "/postulante" && pathname === "/" && !request.nextUrl.searchParams.has("favoritos")) {
    destino.pathname = "/postulante/favoritos";
    return NextResponse.rewrite(destino);
  }

  if (panel) {
    destino.pathname = pathname === "/" ? panel : `${panel}${pathname}`;
    return NextResponse.rewrite(destino);
  }

  // En el dominio principal los paneles no existen.
  if (esRutaDePanel(pathname)) {
    destino.pathname = "/no-encontrada";
    return NextResponse.rewrite(destino);
  }
  return NextResponse.next();
}

function esRutaDePanel(pathname: string): boolean {
  let segmento = pathname.split("/")[1];
  try {
    // `/%61dmin` también es `/admin`.
    segmento = decodeURIComponent(segmento);
  } catch {
    // Codificación inválida: no corresponde a ningún panel.
  }
  return [...PANELES.values()].includes(`/${segmento}`);
}

export const config = {
  // Los recursos internos de Next.js no cambian según el subdominio.
  matcher: "/((?!_next/).*)",
};
