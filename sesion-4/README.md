# Captech React · Sesión 4

Aplicación de práctica del curso Captech React: un panel con secciones de **Dashboard**, **Tareas**, **Usuarios** y **Configuración**. Las tareas y los usuarios se gestionan en memoria (CRUD con validación).

## Stack

- React 19 + TypeScript 7, empaquetado con Vite 8
- React Router 8 (data router, `createBrowserRouter`)
- Ant Design 6 (+ `@ant-design/icons`), con locale `es_ES`
- zod 4 para validar los modelos
- Estado: React Context en `tareas` y zustand en `usuarios`
- Oxlint para el lint
- Vitest + Testing Library (jsdom) para pruebas unitarias y Playwright para e2e
- Gestor de paquetes: **pnpm**

## Comandos

```bash
pnpm install
pnpm dev               # servidor de desarrollo
pnpm build             # tsc -b && vite build → dist/
pnpm preview           # sirve el build de producción
pnpm lint              # oxlint

pnpm test              # Vitest una vez
pnpm test:watch
pnpm test:coverage     # cobertura V8
pnpm test:e2e          # Playwright: proyectos "chromium" (dev :5180) y "prod" (preview :4173)
pnpm test:e2e:prod     # solo contra el build de producción
```

## Estructura

```
src/
  app/            App, router (router.tsx) y providers (antd ConfigProvider + App)
  page/           una página por ruta (Dashboard, Tareas, Usuarios, Configuración, NoEncontrada)
  features/
    tareas/       model/ (zod) · context/ (Context + Provider) · components/ · index.ts
    usuarios/     model/ (zod) · store/ (zustand) · components/ · index.ts
  shared/         AppLayout (menú lateral + breadcrumb + <Outlet />) y utils (reglaZod)
test/
  setup.ts        jest-dom, cleanup de RTL y stub de matchMedia
  unit/           pruebas unitarias (*.test.ts[x])
  e2e/            pruebas Playwright (*.spec.ts)
```

- Rutas: `/`, `/tareas`, `/usuarios` (carga diferida) y `/configuracion`; cualquier otra ruta muestra `NoEncontradaPage`.
- Cada feature se importa solo desde su barrel: `@/features/tareas` o `@/features/usuarios`.
- El alias `@/*` apunta a `src/*`.

## Pruebas

- Las pruebas unitarias van en `test/unit/**/*.{test,spec}.{ts,tsx}`. Hay que importar `test`, `expect` y `vi` desde `vitest`, porque los globals no están activados.
- Las pruebas e2e van en `test/e2e/` (por ejemplo, `usuarios.spec.ts`). Playwright levanta sus propios servidores.

## CI/CD

### Despliegue a AWS (S3 + CloudFront)

Workflow: `sesion-4/.github/workflows/sesion-4-deploy.yml`. Se ejecuta en cada push a `main` que toque `sesion-4/**` y también a mano, con *Run workflow*.

1. **build**: `pnpm install --frozen-lockfile`, `pnpm lint`, pruebas unitarias y `pnpm build`. El `dist/` se guarda como artifact.
2. **deploy** (environment `dev`):
   - Sube `dist/assets/` (archivos con hash) con `Cache-Control: public,max-age=31536000,immutable`.
   - Sube `index.html` y los archivos de `public/` con `no-cache` y `--delete`.
   - Borra los assets de builds anteriores.
   - Invalida CloudFront (`/*`) y espera a que la invalidación termine.
   - Smoke test: `/`, `/tareas` y `/usuarios` deben responder 200. CloudFront reescribe las rutas de la SPA a `/index.html`.

La infraestructura vive en `terraform/sites/landing/envs/dev` (S3, CloudFront, ACM y el usuario IAM deployer). El workflow no ejecuta Terraform.

#### Configuración en GitHub (una sola vez)

En *Settings → Environments → `dev`*:

| Tipo     | Nombre                                        | Origen                                            |
| -------- | --------------------------------------------- | ------------------------------------------------- |
| Secret   | `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | `terraform output -json deployer_credentials`     |
| Variable | `S3_BUCKET`, `CLOUDFRONT_ID`, `SITE_URL`     | `terraform output ci_settings`                    |
| Variable | `AWS_REGION`                                  | la región que se usó en Terraform (`aws_region`)  |

#### Mejoras pendientes

- Reemplazar las access keys por OIDC (`role-to-assume`). Requiere crear un rol IAM en Terraform.
- Agregar un environment `prod` cuando exista `envs/prod`.
- Si la app empieza a usar variables `VITE_*`, descargar el `.env` desde Secrets Manager (`BUILD_SECRET_ARN`) antes del build.

### Pruebas

`sesion-4/.github/workflows/sesion-4-tests.yml` ejecuta las pruebas unitarias y las e2e.

> **Ojo:** GitHub solo ejecuta los workflows que están en `.github/workflows/` en la **raíz** del repositorio (`captech-react/`). Los dos workflows están dentro de `sesion-4/.github/`, así que no se ejecutan hasta copiarlos a la raíz. Ya están escritos para ejecutarse desde ahí (`working-directory: sesion-4` y `paths: sesion-4/**`).
