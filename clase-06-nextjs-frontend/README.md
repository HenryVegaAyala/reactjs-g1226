# ATS: frontend

Aplicación de seguimiento de postulantes (ATS) hecha con Next.js 16 y App Router. Consume la API NestJS de `../clase-06-nextjs-backend`.

> **Estado: en construcción.** Este documento describe el diseño completo; lo ya hecho está marcado en [Fases de implementación](#fases-de-implementación).

## Objetivo

La aplicación tiene tres áreas, cada una con su propio layout y su propia tecnología de interfaz:

- **Público:** cualquier visitante ve las ofertas de trabajo publicadas. Tailwind CSS y componentes propios.
- **Postulante:** una persona registrada completa su perfil, postula y sigue el estado de sus postulaciones. Ant Design.
- **Administrador:** gestiona ofertas, postulaciones y postulantes. Ant Design.

## Rutas

Los grupos de rutas (carpetas entre paréntesis) separan los layouts sin aparecer en la URL.

| Grupo | Ruta en `app` | Pantalla |
| --- | --- | --- |
| `(publico)` | `/` | Portada con las ofertas más recientes |
| `(publico)` | `/trabajos` | Lista de ofertas publicadas |
| — | `/api/visitas` | Contador de visitas: `POST` suma, `GET` transmite el total (SSE) |
| — | `/api/webhooks/cache` | Webhook: `POST` limpia la caché de `postulante` o `trabajos` |
| `(publico)` y `(postulante)` | `/ofertas/eventos` | Avisa de cada limpieza de la caché (SSE) |
| `(publico)` | `/trabajos/[id]` | Detalle de una oferta |
| `(publico)` | `/ingresar` | Inicio de sesión |
| `(publico)` | `/registro` | Registro de postulante |
| `(postulante)` | `/postulante` | Mis postulaciones y su estado |
| `(postulante)` | `/postulante/favoritos/eventos` | Transmite la lista de favoritos cuando cambia (SSE) |
| `(postulante)` | `/postulante/perfil` | Datos personales, CV (URL) y habilidades |
| `(postulante)` | `/postulante/ofertas/[id]/postular` | Formulario de postulación |
| `(admin)` | `/admin` | Resumen |
| `(admin)` | `/admin/ofertas` | Crear, editar, publicar, cerrar y eliminar ofertas |
| `(admin)` | `/admin/ofertas/[id]` | Postulaciones de la oferta y cambio de estado |
| `(admin)` | `/admin/postulantes` | Lista de postulantes |

### Subdominios

Cada panel se abre solo desde su subdominio; `src/proxy.ts` elige el área según el host:

| Dirección | Muestra |
| --- | --- |
| `http://localhost:3000/` | Área pública |
| `http://admin.localhost:3000/` | `/admin` (`/ofertas` muestra `/admin/ofertas`) |
| `http://postulante.localhost:3000/` | `/postulante` (`/perfil` muestra `/postulante/perfil`) |
| `/admin` o `/postulante` en el dominio principal | 404 |
| Cualquier otro subdominio, incluido `www` | 404 |

- Dentro de un panel, los enlaces no llevan el prefijo: `/ofertas`, no `/admin/ofertas`. Para ir al área pública se usa `URL_PRINCIPAL`, de `shared/lib/dominios.ts`.
- `NEXT_PUBLIC_URL_PRINCIPAL` define el dominio principal (por defecto, `http://localhost:3000`). En producción debe estar definida **antes** de `pnpm build`, por ejemplo `https://midominio.com`, y el DNS y el certificado deben cubrir los dos subdominios.
- El subdominio no protege los paneles: el permiso se comprueba aparte (ver [Sesión y roles](#sesión-y-roles)).

## Interfaz por grupo

| Grupo | Interfaz | No puede usar |
| --- | --- | --- |
| `(publico)` | Tailwind CSS v4 y componentes propios | Ant Design ni otra librería de componentes |
| `(postulante)` | Ant Design 6 | Clases de Tailwind |
| `(admin)` | Ant Design 6 | Clases de Tailwind |

`/ingresar` y `/registro` pertenecen al grupo público, así que también se hacen con Tailwind.

**Motivo:** el área pública es la puerta de entrada y debe cargar rápido, así que no descarga el JavaScript ni los estilos de Ant Design. Los paneles necesitan tablas, formularios y modales, que Ant Design ya resuelve.

**Cómo se mantienen separados:**

- **Un layout raíz por grupo.** Se elimina `app/layout.tsx` y cada grupo define su propio `<html>` y `<body>`. Solo el público importa `globals.css` (Tailwind), y así su reinicio de estilos no altera Ant Design.
- **Ant Design solo en los paneles.** Sus layouts usan `ProveedorAntd`, que reúne `AntdRegistry` (de `@ant-design/nextjs-registry`, incluye los estilos en el HTML del servidor), el tema y el idioma español. Los paneles se renderizan en cada petición, porque `AntdRegistry` no se puede prerenderizar con `cacheComponents`.
- **Una sola versión de `@ant-design/cssinjs`:** `pnpm-workspace.yaml` la fija a la que pide `antd`. Con dos copias, los estilos no llegan al HTML del servidor.
- **Componentes separados dentro de cada feature:** `components/publico/` y `components/panel/`. Se importan por su ruta directa, sin un `index.ts` que mezcle ambos.
- **ESLint lo vigila:** `no-restricted-imports` impide importar `antd`, `@ant-design/*` o componentes de panel desde el código público.
- **Público ligero:** Server Components por defecto y `'use client'` solo en las piezas interactivas. La validación con Zod se queda en el servidor.

**Mapa de componentes:**

| Grupo | Ubicación | Componentes |
| --- | --- | --- |
| `(publico)` | `shared/ui/` | Propios: `Boton`, `Campo`, `Tarjeta`, `Etiqueta`, `Alerta`, `Esqueleto` |
| `(publico)` | `features/ofertas/components/publico/` | Propios: `OfertasRecientes`, `TarjetaOferta`, `ListaOfertas`, `DetalleOferta` |
| `(publico)` | `features/favoritos/components/publico/` | Propio: `BotonFavorito` |
| `(postulante)` | `features/favoritos/components/panel/` | `FavoritosEnVivo` y `LimpiarUrl`, sin interfaz |
| `(postulante)` | `features/ofertas/components/panel/` | `OfertasDesplegables` (`Collapse`, `Descriptions`) |
| `(publico)` | `features/auth/components/publico/` | Propios: `FormularioIngreso`, `FormularioRegistro` |
| `(postulante)` | `features/postulaciones/components/panel/` | `MisPostulaciones` (`Table`, `Tag`), `FormularioPostulacion` (`Form`, `Input`) |
| `(postulante)` | `features/postulantes/components/panel/` | `FormularioPerfil` (`Form`, `Input`, `Select`) |
| `(admin)` | `features/ofertas/components/panel/` | `TablaOfertas` (`Table`, `Popconfirm`), `FormularioOferta` (`Form`, `Modal`) |
| `(admin)` | `features/postulaciones/components/panel/` | `TablaPostulaciones` (`Table`, `Select`) |
| `(admin)` | `features/postulantes/components/panel/` | `TablaPostulantes` (`Table`) |

En los paneles, los nombres entre paréntesis son los componentes de Ant Design que usa cada uno.

**Consecuencias:**

- Pasar de un grupo a otro (por ejemplo, de una oferta a su formulario de postulación) recarga la página completa. Dentro de un mismo grupo, la navegación sigue siendo instantánea.
- Sin layout raíz común, la página 404 general necesita `global-not-found.tsx`, una opción todavía experimental de Next.js (`experimental.globalNotFound`).

## Arquitectura basada en features

El código se agrupa por funcionalidad del negocio, no por tipo de archivo.

```text
src/
├── app/                  # Solo rutas y layouts
│   ├── (publico)/        # layout.tsx raíz + globals.css (Tailwind)
│   ├── (postulante)/     # layout.tsx raíz (Ant Design) + postulante/
│   ├── (admin)/          # layout.tsx raíz (Ant Design) + admin/
│   ├── manifest.ts       # PWA
│   └── global-not-found.tsx
├── features/
│   ├── auth/
│   ├── ofertas/
│   ├── postulaciones/
│   ├── postulantes/
│   ├── favoritos/        # Ofertas guardadas, en una cookie del sitio público
│   └── visitas/          # Contador de la portada, en memoria
├── shared/
│   ├── ui/               # Componentes propios con Tailwind (solo público)
│   ├── antd/             # ProveedorAntd y tema (solo paneles)
│   ├── pwa/              # Registro del service worker (los tres grupos)
│   └── lib/              # Cliente HTTP y utilidades, sin interfaz
└── proxy.ts              # Subdominios y, más adelante, redirecciones según la sesión
```

Cada feature sigue la misma estructura y solo crea las carpetas que necesita:

```text
features/ofertas/
├── components/
│   ├── publico/          # Tailwind: tarjeta y detalle de la oferta
│   └── panel/            # Ant Design: tabla y formulario de ofertas
├── api.ts                # Lecturas al backend
├── actions.ts            # Server Actions (crear, editar, publicar...)
├── schemas.ts            # Validación con Zod
└── types.ts
```

**Reglas de dependencia:**

- Solo se importa en un sentido: `app` → `features` → `shared`.
- Una feature no importa a otra. Si una pantalla necesita dos, la página las une en `app`.
- Una `page.tsx` compone piezas de las features y no contiene lógica de negocio.

## Flujo de datos

El navegador nunca llama al backend directamente; todo pasa por el servidor de Next.js.

- **Lecturas:** Server Component → `api.ts` de la feature → cliente HTTP → API NestJS.
- **Escrituras:** formulario → Server Action → validación con Zod → API NestJS → actualización de la caché.

El cliente HTTP de `shared/lib` traduce los errores del backend: 400 (datos inválidos), 404 (no existe) y 409 (conflicto, como postular dos veces a la misma oferta).

Las listas usan la paginación por cursor de la API, que responde `{ items, nextCursor }`.

## Reglas de negocio

Los estados los define el backend, en inglés; la interfaz los muestra en español:

- **Oferta** (`/jobs`): `draft` (borrador), `published` (publicada), `closed` (cerrada). Se publica desde `draft` o `closed`, y solo se cierra una `published`.
- **Postulación** (`/applications`): `received` (recibida), `in_review` (en revisión), `interview` (entrevista), `hired` (contratado), `rejected` (rechazada).

Además:

- Solo se puede postular a una oferta publicada, y una sola vez.
- Una oferta con postulaciones no se elimina: se cierra.
- La API devuelve cualquier oferta por id, también borradores y cerradas. El área pública muestra "No encontramos esta oferta" si no está publicada. El código HTTP sigue siendo 200, porque con `cacheComponents` la respuesta empieza antes de consultar la oferta; Next.js añade `noindex` para que los buscadores no la guarden.

## Sesión y roles

> **Pendiente de decidir:** el backend no tiene login ni roles, así que cualquiera puede llamar a la API y cambiar datos. La propuesta siguiente requiere modificarlo. La alternativa es un login simulado, válido solo como demo de clase.

- El backend incorpora registro, login, los roles `postulante` y `admin`, y guards por endpoint.
- El frontend guarda el token en una cookie `httpOnly`, inaccesible desde JavaScript.
- `proxy.ts` solo redirige a quien no tiene sesión. No es la barrera de seguridad.
- El permiso se comprueba en cada lectura, en cada Server Action y en el backend.
- El id del postulante sale siempre de la sesión, nunca del formulario.

## Caché y renderizado

El proyecto usa `cacheComponents`: los datos son dinámicos salvo que se indique lo contrario.

La estrategia recomendada para cada página y cómo validarla están en [README-RENDERIZADO.md](README-RENDERIZADO.md).

- **Ofertas públicas:** se guardan con `'use cache'` y la etiqueta `ofertas` (`cacheTag`). Se renuevan cada minuto (`cacheLife('minutes')`), por si cambian fuera de esta aplicación.
- **Limpieza manual:** `http://admin.localhost:3000/` tiene botones que llaman a la Server Action `limpiarCache`. La etiqueta `ofertas` cubre todo y `ofertas-postulante`, solo las ofertas consultadas una a una.
- **Limpieza por webhook:** otro sistema puede pedirla al dominio principal. Necesita `WEBHOOK_SECRET` en `.env.local`; `areas` admite `postulante` y `trabajos`:

  ```bash
  curl -X POST http://localhost:3000/api/webhooks/cache \
    -H "Authorization: Bearer $WEBHOOK_SECRET" \
    -H "Content-Type: application/json" \
    -d '{"areas":["postulante","trabajos"]}'
  ```

- **Páginas abiertas:** cada limpieza se avisa por SSE (`/ofertas/eventos`) y `RecargarAlLimpiar` vuelve a pedir la página en todos los navegadores. Las pestañas ocultas se actualizan al volver a ellas.
- **Cambios en las ofertas:** al editar, publicar, cerrar o eliminar una oferta, el backend llama a ese webhook y el área pública se actualiza. Necesita `CACHE_WEBHOOK_URL` y el mismo `WEBHOOK_SECRET` en su `.env`.
- **Datos con sesión:** no se guardan en la caché compartida. Se leen dentro de `<Suspense>`, con un estado de carga.

## PWA: instalación y configuración

La aplicación se podrá instalar en el móvil o el escritorio y mostrará una página propia cuando no haya conexión.

**No hay que instalar ningún paquete.** Next.js genera el manifiesto y el service worker es un archivo corto escrito a mano, así que el compilado apenas crece. Si más adelante hace falta consultar ofertas sin conexión, la opción es [Serwist](https://github.com/serwist/serwist) (`@serwist/turbopack`).

| Archivo | Función |
| --- | --- |
| `src/app/manifest.ts` | Nombre, colores e iconos de la app instalada |
| `src/app/apple-icon.png` | Icono para iOS (180×180) |
| `public/icons/` | `icon-192.png`, `icon-512.png` e `icon-maskable-512.png` |
| `public/sw.js` | Service worker |
| `public/offline.html` | Página sin conexión, con sus estilos incluidos en el propio archivo |
| `src/shared/pwa/registrar-sw.tsx` | Registra el service worker |

**1. Manifiesto**, en `src/app/manifest.ts`. Next.js lo enlaza solo en todas las páginas:

```ts
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "ATS: ofertas de trabajo",
    short_name: "ATS",
    description: "Encuentra ofertas y sigue tus postulaciones",
    lang: "es",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
```

**2. Service worker**, en `public/sw.js`. Solo guarda la página sin conexión:

```js
const CACHE = "ats-v1"; // Cambiar la versión al modificar offline.html
const OFFLINE = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add(OFFLINE)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((claves) =>
        Promise.all(claves.filter((c) => c !== CACHE).map((c) => caches.delete(c))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(fetch(event.request).catch(() => caches.match(OFFLINE)));
});
```

**3. Registro**, en `src/shared/pwa/registrar-sw.tsx`. Se incluye dentro del `<body>` de los tres layouts raíz:

```tsx
"use client";

import { useEffect } from "react";

export function RegistrarSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch((error) => console.error("No se pudo registrar el service worker", error));
  }, []);

  return null;
}
```

**4. Cabeceras**, en `next.config.ts`. Se añaden a la configuración actual para que el navegador siempre reciba la última versión del service worker:

```ts
async headers() {
  return [
    {
      source: "/sw.js",
      headers: [
        { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
        { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
      ],
    },
  ];
},
```

**Reglas:**

- El service worker nunca guarda páginas ni datos de `/postulante` o `/admin`: podrían quedar visibles en un dispositivo compartido.
- `proxy.ts` debe dejar pasar `/sw.js`, `/offline.html`, `/manifest.webmanifest` y `/icons/`, sin exigir sesión.
- En producción hace falta HTTPS; `localhost` funciona sin él.

**Cómo probarla:** el service worker solo se registra en producción, así que no funciona con `pnpm dev`.

1. Ejecuta `pnpm build` y `pnpm start`, y abre `http://localhost:3000` en Chrome.
2. En DevTools → **Application**, comprueba que el manifiesto no tenga errores y que el service worker esté activo.
3. Instala la app desde la barra de direcciones. En iOS se hace desde **Compartir → Agregar a inicio**.
4. En DevTools → **Network**, elige **Offline** y recarga: debe aparecer `offline.html`.

## Puesta en marcha

Requisitos: pnpm y MongoDB. Ambos proyectos usan el puerto 3000 por defecto, así que el backend pasa al 3001.

**1. Backend**, en `../clase-06-nextjs-backend`. Copia `.env.example` como `.env`, ajusta `MONGODB_URI` y pon `PORT=3001`:

```bash
pnpm install
pnpm seed         # datos de ejemplo
pnpm start:dev
```

**2. Frontend**, en esta carpeta. Crea `.env.local` (lo usará el código a partir de la fase 2):

```bash
API_URL=http://localhost:3001
WEBHOOK_SECRET=un-texto-largo-y-aleatorio   # opcional: activa el webhook de caché
```

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

Otros comandos: `pnpm build`, `pnpm lint` y `pnpm exec tsc --noEmit`.

## Fases de implementación

- [x] **1. README:** este documento.
- [x] **2. Base:** cliente HTTP, manejo de errores, los tres layouts raíz, Ant Design en los paneles y reglas de ESLint.
- [x] **3. Público:** componentes propios con Tailwind, lista y detalle de ofertas, con caché.
- [ ] **4. Autenticación:** backend y frontend, según la decisión pendiente.
- [ ] **5. Postulante:** perfil, postulación y seguimiento.
- [ ] **6. Administrador:** ofertas, postulaciones y postulantes.
- [ ] **7. PWA:** manifiesto, iconos, service worker y página sin conexión.
- [ ] **8. Verificación:** lint, tipos, build y recorrido en el navegador con los tres perfiles, incluidos los accesos no permitidos. Comprobar que las páginas públicas no descargan Ant Design y que la app se instala.

## Fuera de alcance

- Búsqueda y filtros por texto o modalidad: la API solo filtra ofertas por estado.
- Subida de archivos de CV: hoy se guarda una URL.
- Notificaciones por correo o push.
- Consultar ofertas o postular sin conexión: la PWA solo muestra un aviso.
