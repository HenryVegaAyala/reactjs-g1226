# Estrategia de renderizado por página

Qué estrategia (SSG, ISR, PPR o SSR) conviene a cada ruta y cómo comprobarla. Medido el 26 de diciembre de 2026 con Next.js 16.5.3, `cacheComponents` y `partialPrefetching`.

> **Estado:** los cambios de la portada y del detalle son una recomendación; todavía no están aplicados.

Con `cacheComponents` no se elige un modo por página: resulta de qué se guarda con `'use cache'` y qué se lee en cada petición.

| Término | Significado en este proyecto |
| --- | --- |
| SSG | Página completa generada al compilar, sin caducidad |
| ISR | Página completa guardada que se renueva cada cierto tiempo |
| PPR | Parte estática inmediata; el resto llega por streaming en cada petición |
| SSR | Contenido generado en cada petición, dentro de `<Suspense>` |

## Recomendación

| Ruta | Hoy | Recomendado | Motivo |
| --- | --- | --- | --- |
| `/` | PPR: las ofertas se piden en cada visita | **ISR**, 1 minuto | Es igual para todos |
| `/trabajos` | PPR: lista en streaming, datos en caché 1 minuto | **PPR**, sin cambios | Depende de `?cursor`, que solo se conoce en la petición |
| `/trabajos/[id]` | PPR: datos en caché, pero la página no se guarda completa | **ISR** con `generateStaticParams` | Es la más importante para SEO y cambia poco |
| `/admin`, `/postulante` | PPR, sin datos aún | **SSR en `<Suspense>`** al añadir la sesión | Datos privados: nunca en la caché compartida |
| 404 general | SSG | **SSG**, sin cambios | No tiene datos |

Las ofertas usan `cacheLife('minutes')`: se renuevan tras 1 minuto y caducan tras 1 hora sin visitas.

## Cambios pendientes

- [ ] **Portada** (`src/app/(publico)/page.tsx`): quitar `connection()` y también el `try/catch`. Si se quedara y la API fallara al compilar, la portada podría quedar guardada sin ofertas.
- [ ] **Detalle** (`src/app/(publico)/trabajos/[id]/page.tsx`): añadir `generateStaticParams` con las ofertas más recientes. Las demás se generan en la primera visita y quedan guardadas.
- [ ] **Acciones del administrador:** cuando existan, invalidar la etiqueta `ofertas` para que los cambios se vean sin esperar el minuto.
- [ ] **Oferta inexistente:** muestra "Oferta no encontrada", pero responde 200 en vez de 404 (medido en desarrollo). La respuesta empieza a enviarse antes de saber si la oferta existe. Conviene revisarlo por SEO.

**Contrapartida:** con ISR, `pnpm build` necesita la API encendida y al menos una oferta publicada; si no, falla. Si el CI no puede acceder a la API, es mejor dejar la portada como está y no añadir `generateStaticParams`.

## Cómo validarlo

Siempre con el build de producción: `pnpm dev` no refleja la caché real. Los ejemplos son para PowerShell y el puerto 3001. Si `pnpm dev` ya lo ocupa, detenlo antes.

### 1. Tipo de cada ruta

```powershell
pnpm build
```

En la tabla final, `○` es estática y `◐` es PPR. Resultado actual:

```text
┌ ◐ /
├ ○ /_not-found
├ ◐ /admin
├ ◐ /postulante
├ ◐ /trabajos
└ ◐ /trabajos/[id]
```

Tras los cambios, `/` debería pasar a `○` y mostrar su tiempo de revalidación.

### 2. Cabeceras

```powershell
pnpm start --port 3001
# En otra terminal:
curl.exe -s -D - -o NUL http://localhost:3001/
```

| Cabecera | Significado |
| --- | --- |
| `x-nextjs-prerender: 1` | La respuesta usa contenido prerenderizado |
| `x-nextjs-postponed: 1` | Una parte se genera en cada petición (PPR) |
| `x-nextjs-cache: HIT` | Página servida desde la caché |
| `x-nextjs-cache: STALE` | Servida desde la caché mientras se renueva |

Hoy `/`, `/trabajos`, `/trabajos/[id]` y el panel de administrador devuelven `x-nextjs-postponed: 1`. Con ISR, en la portada y el detalle debería desaparecer y verse `x-nextjs-cache`.

### 3. Revalidación

1. Abre una oferta y cambia su título en la API.
2. Espera más de 1 minuto.
3. Recarga dos veces: la primera puede mostrar el título viejo; la segunda, el nuevo.

### 4. Caché de datos

```powershell
$env:NEXT_PRIVATE_DEBUG_CACHE = 1
pnpm start --port 3001
```

Visita dos veces la misma oferta y busca `cache handler hit` en la terminal. Al terminar, ejecuta `Remove-Item Env:NEXT_PRIVATE_DEBUG_CACHE`.

### 5. API caída

Con los cambios aplicados, visita las páginas, apaga la API y recarga: las ya guardadas deberían seguir funcionando.

## Referencias

En `node_modules/next/dist/docs/app/`:

- `guides/incremental-static-regeneration-cache-components.md`
- `api-reference/functions/cacheLife.md`
- `api-reference/functions/generate-static-params.md`
