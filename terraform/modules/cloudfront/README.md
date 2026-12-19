# Módulo: cloudfront

Distribución CloudFront para SPAs (React Router u otro router client-side) servidas desde un bucket S3 privado vía **OAC**. Caching por tipo de archivo, security headers/CSP configurables, redirects 301 y routing SPA en el edge.

## Uso

```terraform
module "cloudfront" {
  source = "../../../../modules/cloudfront"

  project_name       = "example"
  environment        = "dev"
  site               = "landing"
  bucket_name        = module.s3.bucket_name
  bucket_arn         = module.s3.bucket_arn
  bucket_domain_name = module.s3.bucket_domain_name

  api_origin           = "https://api.example.com"
  enable_marketing_csp = true
  enable_ai_seo_files  = true
}
```

## Recursos creados

- `aws_cloudfront_origin_access_control` — OAC `{project}-{env}-{site}-oac` (o `oac_name`)
- `aws_cloudfront_distribution` — IPv6, HTTP/2 + HTTP/3, `PriceClass_All`, TLS mínimo `TLSv1.2_2021`, SNI
- `aws_s3_bucket_policy` — `s3:GetObject` solo para esta distribución (`AWS:SourceArn`)
- 2 CloudFront Functions (`cloudfront-js-2.0`): `-rewrite` y `-remove-server-header`
- Cache policies propias: `html-swr`, `assets-immutable` y, con `enable_ai_seo_files`, `ai-files` y `seo-files`
- 2 response headers policies `{project}-{env}-{site}-web-*` (`security-headers` y `assets-immutable-headers`; las otras 4 están comentadas en `main.tf` por el límite de la cuenta) (o lookup por nombre si `create_response_headers_policies = false`)

## Behaviors (orden de prioridad)

| Path | Cache policy | Response headers | Notas |
|------|--------------|------------------|-------|
| `/sw.js` | CachingDisabled (managed) | security-headers | Service worker — nunca cachear |
| `/assets/*` | assets-immutable (1 año) | assets-immutable-headers | Assets hasheados por Vite |
| `/fonts/*` | assets-immutable (1 año) | fonts-immutable-headers | CORS + immutable |
| `/images/*` | CachingOptimized (managed) | assets-headers | CORP cross-origin |
| `/icons/*` | CachingOptimized (managed) | assets-headers | CORP cross-origin |
| `/llms.txt`, `/llms-full.txt`, `/pricing.md`, `/.well-known/ai-plugin.json`, `/.well-known/security.txt` | ai-files (1 día, máx. 7) | ai-files-headers | Solo con `enable_ai_seo_files` |
| `/sitemap*.xml`, `/robots.txt` | seo-files (1 h) | seo-files-headers | Solo con `enable_ai_seo_files` |
| `/*` (default) | html-swr (mín. 1 h, 1 día edge) | security-headers | El browser siempre revalida |

Errores 403/404 de S3 sirven `/index.html` con status 200 (red de seguridad del routing SPA).

## CloudFront Functions

- **`rewrite`** (viewer request), en este orden:
  1. dominio alternativo (`alt_domain_host` / `alt_www_domain_host`) → 301 a `canonical_host`
  2. `www.` → 301 al apex
  3. HTTP → 301 a HTTPS
  4. rutas con extensión conocida pasan tal cual
  5. trailing slash → 301 sin slash
  6. el resto → `/index.html` (routing SPA)

  Los redirects conservan el query string (UTMs, gclid, fbclid).
- **`remove-server-header`** (viewer response): elimina el header `Server` y fija `Content-Type` con `charset=UTF-8` según la extensión (`txt`, `md`, `html`, `css`, `csv`, `xml`, `js`, `json`, `webmanifest`).

## Variables

**Requeridas**

| Variable | Descripción |
|----------|-------------|
| `project_name`, `environment`, `site` | Identificación y nombres de recursos |
| `bucket_name`, `bucket_arn`, `bucket_domain_name` | Bucket origen (outputs del módulo `s3`) |

**Opcionales**

| Variable | Default | Descripción |
|----------|---------|-------------|
| `enable_domain` | `false` | Habilitar dominio personalizado |
| `domain_name` | `""` | Dominio completo (ej: `dev.example.com`) |
| `certificate_arn` | `""` | ARN del certificado ACM (requerido con dominio) |
| `redirect_www` | `false` | Redirigir www → apex |
| `www_domain_name` | `""` | Dominio www (requerido con `redirect_www`) |
| `alt_domain_host` | `""` | Dominio alternativo a redirigir 301 (ej: `example.net`) |
| `alt_www_domain_host` | `""` | Variante www del dominio alternativo |
| `canonical_host` | `""` | Host destino del redirect del dominio alternativo |
| `api_origin` | `""` | Origen `https://` de la API para `connect-src` (validado) |
| `extra_connect_src` | `[]` | Orígenes extra para `connect-src` |
| `enable_marketing_csp` | `true` | Orígenes GTM/GA4/Tag Assistant/Clarity en la CSP |
| `preload_fonts` | `[]` | Fuentes `.woff2` a precargar vía header `Link` |
| `enable_ai_seo_files` | `true` | Behaviors/policies de archivos AI y SEO |
| `create_response_headers_policies` | `true` | `false` para reutilizar las de otro sitio |
| `response_headers_policies_name_prefix` | `""` | Prefijo de las policies a reutilizar (ej: `example-dev-admin-web`) |
| `enable_logging` | `false` | Logs de CloudFront |
| `logging_bucket` | `""` | Bucket de logs (prefijo `cloudfront/`) |
| `geo_restriction_type` | `"none"` | `none`, `blacklist` o `whitelist` (validado) |
| `geo_restriction_locations` | `[]` | Países ISO 3166-1 alpha-2 (ej: `["KP","IR"]`) |
| `enable_origin_shield` | `false` | Origin Shield en `us-east-1` (costo extra por request) |
| `oac_name` | `""` | Nombre explícito del OAC si el default ya existe |

## Outputs

| Output | Descripción |
|--------|-------------|
| `distribution_id` | ID de la distribución (invalidaciones) |
| `distribution_arn` | ARN de la distribución (políticas IAM) |
| `distribution_domain` | Dominio `xxxx.cloudfront.net` |
| `distribution_zone_id` | Hosted zone ID de CloudFront (registros ALIAS) |
| `cloudfront_url` | URL `https://` (dominio propio o `*.cloudfront.net`) |

## Notas de seguridad

- CSP sin `'unsafe-inline'` en `script-src` (las SPAs no usan scripts inline); Turnstile (`challenges.cloudflare.com`) siempre permitido.
- HSTS `max-age=63072000; includeSubDomains; preload`.
- `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` restrictiva.
- El bucket solo es legible por esta distribución (OAC + `AWS:SourceArn`).
