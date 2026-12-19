# ==============================================================================
# MÓDULO CLOUDFRONT - Distribución CDN única
# ==============================================================================

variable "project_name" {
  type        = string
  description = "Nombre del proyecto"
}

variable "environment" {
  type        = string
  description = "Ambiente de despliegue (dev, staging, prod)"
}

variable "site" {
  type        = string
  description = "Nombre del sitio (landing, intranet, blog, admin)"
}

variable "enable_domain" {
  type        = bool
  default     = false
  description = "Habilitar dominio personalizado"
}

variable "domain_name" {
  type        = string
  default     = ""
  description = "Dominio completo (ej: dev.landing.example.com)"
}

variable "certificate_arn" {
  type        = string
  default     = ""
  description = "ARN del certificado ACM (solo requerido si enable_domain = true)"
}

variable "api_origin" {
  type        = string
  default     = ""
  description = "Origen HTTPS de la API backend, inyectado en connect-src de la CSP. El sitio hace fetch a este host; sin él el navegador bloquea la petición. Vacío = no se añade ningún host de API a connect-src."

  validation {
    condition     = var.api_origin == "" || can(regex("^https://[a-z0-9.-]+$", var.api_origin))
    error_message = "api_origin debe ser un origen HTTPS sin path (ej: https://api.example.com) o cadena vacía."
  }
}

variable "extra_connect_src" {
  type        = list(string)
  default     = []
  description = "Orígenes adicionales para connect-src de la CSP (ej: [\"https://api-staging.example.com\"]). Se concatenan después de api_origin."
}

# ==============================================================================
# CSP — ORÍGENES DE MARKETING
# ==============================================================================
# Todos los sitios son SPA (client-side rendering): no hay scripts inline, así
# que la CSP no incluye 'unsafe-inline' en script-src.

variable "enable_marketing_csp" {
  type        = bool
  default     = true
  description = "Incluye en la CSP los orígenes de GTM, GA4, Tag Assistant y Microsoft Clarity (script-src, script-src-elem, connect-src, frame-src). Turnstile (challenges.cloudflare.com) se mantiene siempre porque también lo usa admin. Poner false en sitios sin estas integraciones (admin, intranet) para no ampliar la CSP con orígenes que no se usan."
}

variable "bucket_domain_name" {
  type        = string
  description = "Regional domain name de S3 para CloudFront"
}

variable "bucket_name" {
  type        = string
  description = "Nombre del bucket S3"
}

variable "bucket_arn" {
  type        = string
  description = "ARN del bucket S3"
}

variable "redirect_www" {
  type        = bool
  default     = false
  description = "Redirigir www.dominio al dominio apex (sin www). Requiere que el certificado cubra ambos dominios"
}

variable "www_domain_name" {
  type        = string
  default     = ""
  description = "Dominio www completo (ej: www.example.com). Requerido si redirect_www = true"
}

variable "alt_domain_host" {
  type        = string
  default     = ""
  description = "Dominio alternativo (apex) que se sirve por esta distribución solo para redirigir 301 al canónico (ej: example.net). Vacío = desactivado. Requiere que el certificado lo cubra."
}

variable "alt_www_domain_host" {
  type        = string
  default     = ""
  description = "Variante www del dominio alternativo (ej: www.example.net). Vacío = no se añade alias www para el alt."
}

variable "canonical_host" {
  type        = string
  default     = ""
  description = "Host canónico de destino del redirect del dominio alternativo (ej: example.com). Requerido si alt_domain_host != \"\"."
}

variable "enable_logging" {
  type        = bool
  default     = false
  description = "Habilitar CloudFront logging"
}

variable "logging_bucket" {
  type        = string
  default     = ""
  description = "Bucket para CloudFront logs"
}

variable "geo_restriction_type" {
  type        = string
  default     = "none"
  description = "Tipo de restricción geográfica de CloudFront: none, whitelist o blacklist."

  validation {
    condition     = contains(["none", "whitelist", "blacklist"], var.geo_restriction_type)
    error_message = "geo_restriction_type debe ser: none, whitelist o blacklist."
  }
}

variable "geo_restriction_locations" {
  type        = list(string)
  default     = []
  description = "Códigos de país ISO 3166-1 alpha-2 para la restricción geográfica (ej: [\"KP\", \"IR\", \"BY\"])."
}

variable "enable_origin_shield" {
  type        = bool
  default     = false
  description = "Activar Origin Shield como capa de caché adicional entre CloudFront y S3. Costo: ~$0.01/10k requests."
}

variable "preload_fonts" {
  type        = list(string)
  default     = []
  description = "Rutas de fuentes .woff2 críticas a precargar vía header Link en el HTML (ej: [\"/fonts/inter-latin-regular.woff2\"]). Deben tener nombre estable (sin hash de build)."
}

# ==============================================================================
# REUTILIZACIÓN DE RESPONSE HEADERS POLICIES
# ==============================================================================
# AWS tiene un límite por cuenta para custom response headers policies.
# Cuando hay varios sitios (landing, admin, intranet) en la misma cuenta, se
# pueden compartir las 7 políticas creadas por otro sitio en lugar de crear
# duplicados. Pasar create_response_headers_policies = false y
# response_headers_policies_name_prefix = "<project>-<env>-<site>-web" en el
# sitio que reutiliza, para que use data sources en lugar de crear recursos.

variable "create_response_headers_policies" {
  type        = bool
  default     = true
  description = "Crear nuevas response headers policies. Poner false en sitios secundarios (admin, intranet) para reutilizar las de otro sitio y evitar TooManyResponseHeadersPolicies."
}

variable "response_headers_policies_name_prefix" {
  type        = string
  default     = ""
  description = "Prefijo de los nombres de las response headers policies a reutilizar. Solo usado cuando create_response_headers_policies = false. Ej: 'example-dev-admin-web'."
}

# ==============================================================================
# AI/SEO MACHINE-READABLE FILES — OPT-OUT PARA SITIOS PRIVADOS
# ==============================================================================
# admin e intranet son SPAs internas (IP-whitelisted / SSO), no propiedades
# públicas que se quiera indexar en Google o citar por crawlers de IA. Los
# behaviors de /llms.txt, /sitemap*.xml, /robots.txt, etc. no sirven ningún
# propósito ahí y solo consumen cuota de cache/response-headers policies de
# la cuenta. Poner false en admin e intranet; dejar el default (true) en
# sitios públicos como landing.

variable "enable_ai_seo_files" {
  type        = bool
  default     = true
  description = "Crea (o, si create_response_headers_policies=false, busca por data source) los behaviors, cache policies y response headers policies de archivos AI/SEO (llms.txt, llms-full.txt, pricing.md, .well-known/ai-plugin.json, .well-known/security.txt, sitemap*.xml, robots.txt). Poner false en sitios que no deben ser indexados/citados (admin, intranet)."
}

# ==============================================================================
# NOMBRE DEL OAC
# ==============================================================================
# Los nombres de OAC son únicos por cuenta. Por defecto: {project}-{env}-{site}-oac.
# Pasar un nombre explícito solo si otro stack de la cuenta ya usa ese nombre.
variable "oac_name" {
  type        = string
  default     = ""
  description = "Nombre explícito del Origin Access Control. Vacío = '{project}-{env}-{site}-oac'. Usar solo si el nombre por defecto ya existe en la cuenta."
}

# ==============================================================================
# LOCALS
# ==============================================================================

locals {
  # Managed Cache Policy IDs
  common_cache_policy_id     = "658327ea-f89d-4fab-a63d-7e88639e58f6" # CachingOptimized
  caching_disabled_policy_id = "4135ea2d-6df8-44a3-9df3-4b5a84be39ad" # CachingDisabled

  # Hosts propios que se añaden a connect-src de la CSP (la API backend y
  # cualquier origen extra). Se antepone un espacio solo si hay algo que añadir
  # para no dejar dobles espacios en la directiva.
  csp_connect_extra_hosts = compact(concat([var.api_origin], var.extra_connect_src))
  csp_connect_extra       = length(local.csp_connect_extra_hosts) > 0 ? " ${join(" ", local.csp_connect_extra_hosts)}" : ""

  # Fragmentos condicionales de la CSP (ver variable enable_marketing_csp).
  csp_marketing_script  = var.enable_marketing_csp ? " https://www.googletagmanager.com https://www.google-analytics.com https://www.gstatic.com https://tagassistant.google.com https://www.clarity.ms https://*.clarity.ms" : ""
  csp_marketing_connect = var.enable_marketing_csp ? " https://www.google-analytics.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://www.googletagmanager.com https://www.google.com https://tagassistant.google.com https://stats.g.doubleclick.net https://www.clarity.ms https://*.clarity.ms https://c.bing.com" : ""
  csp_marketing_frame   = var.enable_marketing_csp ? " https://www.googletagmanager.com https://tagassistant.google.com" : ""

  # Link header: preload de fuentes críticas + sitemap (solo si hay AI/SEO files).
  link_header = join(", ", concat(
    [for f in var.preload_fonts : "<${f}>; rel=preload; as=font; type=\"font/woff2\"; crossorigin"],
    var.enable_ai_seo_files ? ["</sitemap.xml>; rel=\"sitemap\"; type=\"application/xml\""] : [],
  ))

  default_tags = {
    Environment = var.environment
    ManagedBy   = "Terraform"
    Project     = var.project_name
    Module      = "cloudfront"
  }

  # Prefijo con el que este módulo nombra las 7 response headers policies que
  # crea. El sufijo "-web" evita choques con otras distribuciones del mismo site.
  rhp_create_prefix = "${var.project_name}-${var.environment}-${var.site}-web"

  # Prefijo para lookup de policies existentes cuando create_response_headers_policies = false.
  # Si se pasa un prefijo explícito (ej: "example-dev-admin-web"), se usa ese.
  # Si no, usa el prefijo por defecto del propio sitio (idéntico al de creación).
  rhp_prefix = var.response_headers_policies_name_prefix != "" ? var.response_headers_policies_name_prefix : local.rhp_create_prefix

  # Nombre del OAC: explícito si se pasa, si no la fórmula por defecto.
  oac_name = var.oac_name != "" ? var.oac_name : "${var.project_name}-${var.environment}-${var.site}-oac"

  # IDs resueltos: desde el recurso creado (create=true) o desde el data source (create=false).
  rhp_security_headers_id      = var.create_response_headers_policies ? aws_cloudfront_response_headers_policy.security_headers[0].id : data.aws_cloudfront_response_headers_policy.security_headers[0].id
  rhp_static_assets_headers_id = var.create_response_headers_policies ? aws_cloudfront_response_headers_policy.static_assets_headers[0].id : data.aws_cloudfront_response_headers_policy.static_assets_headers[0].id
  rhp_fonts_cors_headers_id    = var.create_response_headers_policies ? aws_cloudfront_response_headers_policy.fonts_cors_headers[0].id : data.aws_cloudfront_response_headers_policy.fonts_cors_headers[0].id
  rhp_ai_files_headers_id      = var.enable_ai_seo_files ? (var.create_response_headers_policies ? aws_cloudfront_response_headers_policy.ai_files_headers[0].id : data.aws_cloudfront_response_headers_policy.ai_files_headers[0].id) : ""
  rhp_seo_files_headers_id     = var.enable_ai_seo_files ? (var.create_response_headers_policies ? aws_cloudfront_response_headers_policy.seo_files_headers[0].id : data.aws_cloudfront_response_headers_policy.seo_files_headers[0].id) : ""
  rhp_assets_immutable_id      = var.create_response_headers_policies ? aws_cloudfront_response_headers_policy.assets_immutable_headers[0].id : data.aws_cloudfront_response_headers_policy.assets_immutable_headers[0].id
  rhp_fonts_immutable_id       = var.create_response_headers_policies ? aws_cloudfront_response_headers_policy.fonts_immutable_headers[0].id : data.aws_cloudfront_response_headers_policy.fonts_immutable_headers[0].id
}

# ==============================================================================
# ORIGIN ACCESS CONTROL
# ==============================================================================

resource "aws_cloudfront_origin_access_control" "oac" {
  name                              = local.oac_name
  description                       = "OAC for ${var.bucket_name} S3 web bucket"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

# ==============================================================================
# DATA SOURCES - Políticas existentes (solo cuando create_response_headers_policies = false)
# ==============================================================================

data "aws_cloudfront_response_headers_policy" "security_headers" {
  count = var.create_response_headers_policies ? 0 : 1
  name  = "${local.rhp_prefix}-security-headers"
}

data "aws_cloudfront_response_headers_policy" "static_assets_headers" {
  count = var.create_response_headers_policies ? 0 : 1
  name  = "${local.rhp_prefix}-assets-headers"
}

data "aws_cloudfront_response_headers_policy" "fonts_cors_headers" {
  count = var.create_response_headers_policies ? 0 : 1
  name  = "${local.rhp_prefix}-fonts-cors-headers"
}

data "aws_cloudfront_response_headers_policy" "ai_files_headers" {
  count = !var.create_response_headers_policies && var.enable_ai_seo_files ? 1 : 0
  name  = "${local.rhp_prefix}-ai-files-headers"
}

data "aws_cloudfront_response_headers_policy" "seo_files_headers" {
  count = !var.create_response_headers_policies && var.enable_ai_seo_files ? 1 : 0
  name  = "${local.rhp_prefix}-seo-files-headers"
}

data "aws_cloudfront_response_headers_policy" "assets_immutable_headers" {
  count = var.create_response_headers_policies ? 0 : 1
  name  = "${local.rhp_prefix}-assets-immutable-headers"
}

data "aws_cloudfront_response_headers_policy" "fonts_immutable_headers" {
  count = var.create_response_headers_policies ? 0 : 1
  name  = "${local.rhp_prefix}-fonts-immutable-headers"
}

# ==============================================================================
# SECURITY HEADERS POLICY
# ==============================================================================

resource "aws_cloudfront_response_headers_policy" "security_headers" {
  count   = var.create_response_headers_policies ? 1 : 0
  name    = "${local.rhp_create_prefix}-security-headers"
  comment = "Security headers for ${var.project_name} ${var.environment} ${var.site}"

  security_headers_config {
    content_type_options {
      override = true
    }

    frame_options {
      frame_option = "DENY"
      override     = true
    }

    referrer_policy {
      referrer_policy = "strict-origin-when-cross-origin"
      override        = true
    }

    xss_protection {
      mode_block = true
      protection = true
      override   = true
    }

    strict_transport_security {
      access_control_max_age_sec = 63072000
      include_subdomains         = true
      preload                    = true
      override                   = true
    }

    content_security_policy {
      # - Sin 'unsafe-inline' en script-src: las SPAs no usan scripts inline.
      # - Orígenes de marketing (enable_marketing_csp): GTM, GA4, Tag Assistant y
      #   Microsoft Clarity. *.clarity.ms es obligatorio (el bootstrap carga
      #   scripts.clarity.ms) y analytics.google.com se lista aparte porque el
      #   wildcard *.analytics.google.com no cubre el apex.
      # - api_origin / extra_connect_src: hosts de API añadidos a connect-src.
      #   Ajustarlos con variables, no editando esta cadena.
      # - Cloudflare Turnstile (challenges.cloudflare.com) siempre permitido.
      content_security_policy = "default-src 'self'; script-src 'self'${local.csp_marketing_script} https://challenges.cloudflare.com; script-src-elem 'self'${local.csp_marketing_script} https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; style-src-elem 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self'${local.csp_connect_extra}${local.csp_marketing_connect} https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com${local.csp_marketing_frame}; manifest-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests;"
      override                = true
    }
  }

  custom_headers_config {
    items {
      header   = "Permissions-Policy"
      value    = "geolocation=(), microphone=(), camera=()"
      override = true
    }

    # Previene cross-origin leaks (Spectre)
    items {
      header   = "Cross-Origin-Opener-Policy"
      value    = "same-origin"
      override = true
    }

    # Restringe lectura cross-origin de recursos
    items {
      header   = "Cross-Origin-Resource-Policy"
      value    = "same-origin"
      override = true
    }

    # ⚠️ BFCACHE: Se usa "no-cache, must-revalidate" en lugar de "no-store, no-cache, must-revalidate"
    # porque "no-store" impide que el navegador use el back/forward cache (bfcache),
    # degradando la experiencia de usuario en navegaciones hacia atrás/adelante.
    # "no-cache" obliga al navegador a revalidar con el servidor antes de usar la caché
    # pero no bloquea el bfcache.
    # Refs: https://web.dev/bfcache/#never-use-cache-control-no-store
    items {
      header   = "Cache-Control"
      value    = "no-cache, must-revalidate"
      override = true
    }

    # COEP "require-corp" rompe Turnstile, Google Analytics y los scrapers de
    # OG image (Slack/LinkedIn/WhatsApp). Solo hace falta para
    # SharedArrayBuffer/WASM threads; si se necesita, añadir también
    # "Cross-Origin-Resource-Policy: cross-origin" en recursos de terceros.
    items {
      header   = "Cross-Origin-Embedder-Policy"
      value    = "unsafe-none"
      override = true
    }

    # Defensa en profundidad: bloquea acceso de Flash/PDF a recursos del sitio
    # Aunque Flash está obsoleto, se agrega como práctica de mínimo privilegio
    # Refs: https://owasp.org/www-project-secure-headers/
    items {
      header   = "X-Permitted-Cross-Domain-Policies"
      value    = "none"
      override = true
    }

    # ── SEO: noindex en entornos non-prod ─────────────────────────────────────
    # Si el CloudFront dev queda alcanzable públicamente (subdomain o URL
    # default), Google indexaría su contenido y crearía duplicate content
    # respecto a prod, erosionando rankings reales. Este header instruye a
    # crawlers a no indexar, seguir enlaces, ni servir copias archivadas.
    # Solo se emite cuando var.environment != "prod".
    dynamic "items" {
      for_each = var.environment == "prod" ? [] : [1]
      content {
        header   = "X-Robots-Tag"
        value    = "noindex, nofollow, noarchive"
        override = true
      }
    }

    # ── PERFORMANCE: Link header con preload de fuentes + sitemap ─────────────
    # El navegador empieza a descargar las fuentes al recibir el HTML, en
    # paralelo con el CSS. crossorigin es obligatorio aunque sea same-origin
    # (las fuentes se piden en modo CORS anonymous). rel="sitemap" es una pista
    # extra de discovery para crawlers. Ver variable preload_fonts.
    dynamic "items" {
      for_each = local.link_header != "" ? [1] : []
      content {
        header   = "Link"
        value    = local.link_header
        override = true
      }
    }

  }
}

# ==============================================================================
# RESPONSE HEADERS POLICY - Assets estáticos (/assets/*, /fonts/*)
# Sin override de Cache-Control para respetar CachingOptimized del behavior
# ==============================================================================

resource "aws_cloudfront_response_headers_policy" "static_assets_headers" {
  count   = var.create_response_headers_policies ? 1 : 0
  name    = "${local.rhp_create_prefix}-assets-headers"
  comment = "Security headers for immutable static assets (no Cache-Control override)"

  security_headers_config {
    content_type_options {
      override = true
    }
    strict_transport_security {
      access_control_max_age_sec = 63072000
      include_subdomains         = true
      preload                    = true
      override                   = true
    }
    referrer_policy {
      referrer_policy = "strict-origin-when-cross-origin"
      override        = true
    }
    xss_protection {
      mode_block = true
      protection = true
      override   = true
    }
    frame_options {
      frame_option = "SAMEORIGIN"
      override     = true
    }
  }

  custom_headers_config {
    items {
      header   = "Permissions-Policy"
      value    = "geolocation=(), microphone=(), camera=()"
      override = true
    }
    # Assets (JS/CSS) deben ser cargables cross-origin por la SPA
    items {
      header   = "Cross-Origin-Resource-Policy"
      value    = "cross-origin"
      override = true
    }
  }
}

# ==============================================================================
# RESPONSE HEADERS POLICY - Fuentes (/fonts/*)
# Assets + CORS para permitir carga de fuentes desde cualquier origen
# ==============================================================================

resource "aws_cloudfront_response_headers_policy" "fonts_cors_headers" {
  count   = var.create_response_headers_policies ? 1 : 0
  name    = "${local.rhp_create_prefix}-fonts-cors-headers"
  comment = "CORS + security headers for font assets"

  cors_config {
    access_control_allow_credentials = false
    access_control_allow_headers {
      items = ["*"]
    }
    access_control_allow_methods {
      items = ["GET", "HEAD"]
    }
    access_control_allow_origins {
      items = ["*"]
    }
    origin_override = true
  }

  security_headers_config {
    content_type_options {
      override = true
    }
    strict_transport_security {
      access_control_max_age_sec = 63072000
      include_subdomains         = true
      preload                    = true
      override                   = true
    }
    referrer_policy {
      referrer_policy = "strict-origin-when-cross-origin"
      override        = true
    }
    xss_protection {
      mode_block = true
      protection = true
      override   = true
    }
  }

  custom_headers_config {
    items {
      header   = "Permissions-Policy"
      value    = "geolocation=(), microphone=(), camera=()"
      override = true
    }
  }
}

# ==============================================================================
# CLOUDFRONT FUNCTION - Reescritura de URI para SPAs
# ==============================================================================

# rewrite_uri — lógica completa:
#   0. dominio alternativo (alt_domain_host / www) → canonical_host redirect 301.
#      Consolida un dominio de marca (ej: example.net) al canónico (example.com)
#      sin servir su contenido — evita duplicate content y reúne link equity.
#   1. www → apex redirect 301 (URL canónica única)
#   2. HTTP → HTTPS redirect 301
#   3a. Passthrough de assets con extensión (js, css, webp, avif, md, etc.)
#   3b. Trailing slash → 301 al canónico sin barra (evita duplicate content en GSC)
#   3c. Cualquier otra ruta → /index.html (SPA): el build solo genera un
#       index.html en la raíz y React Router resuelve la ruta en el cliente
#       (incluidos callbacks OAuth como /auth/callback).
#
# Todos los redirects 301 (www→apex, http→https, trailing slash)
# preservan el query string vía qs(req). En CloudFront Functions el query string
# vive en request.querystring (NO en request.uri), por lo que reconstruirlo y
# re-anexarlo al Location evita perder UTMs/gclid/fbclid en la redirección
# (atribución de campañas). Soporta parámetros multi-valor (?a=1&a=2) y
# flags sin valor (?debug).
resource "aws_cloudfront_function" "rewrite_uri" {
  name    = "${var.project_name}-${var.environment}-${var.site}-rewrite"
  runtime = "cloudfront-js-2.0"
  comment = "Alt-domain redirect, www to apex, HTTP to HTTPS, trailing slash, SPA routing"
  publish = true
  code    = <<-EOF
function qs(r){var s=r.querystring,p=[];for(var k in s){var v=s[k];if(v.multiValue){for(var i=0;i<v.multiValue.length;i++){p.push(v.multiValue[i].value!==''?k+'='+v.multiValue[i].value:k);}}else{p.push(v.value!==''?k+'='+v.value:k);}}return p.length?'?'+p.join('&'):'';}
function handler(event){var req=event.request,uri=req.uri,host=req.headers['host']?req.headers['host'].value:'';var q=qs(req);var ALT='${var.alt_domain_host}',ALTW='${var.alt_www_domain_host}',CANON='${var.canonical_host}';if(CANON!==''&&(host===ALT||host===ALTW)){return{statusCode:301,statusDescription:'Moved Permanently',headers:{location:{value:'https://'+CANON+uri+q},'cache-control':{value:'max-age=31536000'}}};}if(host.startsWith('www.')){return{statusCode:301,statusDescription:'Moved Permanently',headers:{location:{value:'https://'+host.slice(4)+uri+q},'cache-control':{value:'max-age=31536000'}}};}var proto=req.headers['cloudfront-forwarded-proto']?req.headers['cloudfront-forwarded-proto'].value:'';if(proto==='http'){return{statusCode:301,statusDescription:'Moved Permanently',headers:{location:{value:'https://'+host+uri+q},'cache-control':{value:'max-age=31536000'}}};}if(/\.(html|js|css|webp|avif|png|jpe?g|svg|ico|woff2?|map|xml|txt|md|webmanifest|json)$/.test(uri))return req;if(uri.length>1&&uri.endsWith('/')){return{statusCode:301,statusDescription:'Moved Permanently',headers:{location:{value:'https://'+host+uri.slice(0,-1)+q},'cache-control':{value:'max-age=31536000'}}};}req.uri='/index.html';return req;}
EOF
}

# ==============================================================================
# CLOUDFRONT FUNCTION - Eliminar header Server de respuestas
# ==============================================================================

# remove_server_header — lógica:
#   1. Elimina el header Server (expone "AmazonS3" al exterior)
#   2. Fuerza Content-Type correcto con charset=UTF-8 derivando el MIME por
#      extensión de URI (más fiable que el metadata de S3). Soporta:
#      txt, md, html, css, csv, xml, js. Fallback: añade charset si el tipo
#      existente es text/* y no lo incluye.
resource "aws_cloudfront_function" "remove_server_header" {
  name    = "${var.project_name}-${var.environment}-${var.site}-remove-server-header"
  runtime = "cloudfront-js-2.0"
  comment = "Remove Server header + force correct Content-Type charset=UTF-8"
  publish = true
  code    = <<-EOF
function handler(event){var resp=event.response,h=resp.headers,uri=event.request.uri;if(h['server'])delete h['server'];var MIME={'txt':'text/plain','md':'text/markdown','html':'text/html','css':'text/css','csv':'text/csv','xml':'text/xml','js':'text/javascript','json':'application/json','webmanifest':'application/manifest+json'};var dot=uri.lastIndexOf('.'),ext=dot!==-1?uri.slice(dot+1).toLowerCase():'',mime=MIME[ext];if(mime){h['content-type']={value:mime+'; charset=UTF-8'};}else if(h['content-type']){var ct=h['content-type'].value;if(ct.indexOf('text/')!==-1&&ct.indexOf('charset')===-1)h['content-type'].value=ct+'; charset=UTF-8';}return resp;}
EOF
}

# ==============================================================================
# CACHE POLICY PERSONALIZADA - HTML (stale-while-revalidate)
# ==============================================================================
# Sirve HTML desde el edge durante 1 día; cuando el TTL vence CloudFront
# re-valida contra S3 en background. Equivalente al stale-while-revalidate
# de Netlify: el visitante siempre recibe respuesta rápida desde el edge.
#
# A diferencia de UseOriginCacheControlHeaders (DefaultTTL=0), esta policy
# ignora el max-age=0 de S3 y cachea en edge según min/default/max_ttl aquí.
# El browser sí recibe el Cache-Control de la response headers policy
# (no-cache, must-revalidate) → browser siempre re-valida, edge no.
# ==============================================================================

resource "aws_cloudfront_cache_policy" "html_swr" {
  name    = "${var.project_name}-${var.environment}-${var.site}-html-swr"
  comment = "HTML: edge TTL 1 día (stale-while-revalidate), ignora query strings"

  # min_ttl = 3600 fuerza al menos 1 hora de caché en edge aunque el origin
  # envíe Cache-Control: max-age=0 (que es lo que hace `aws s3 sync` cuando
  # los objetos HTML se suben con esa cabecera). Sin min_ttl > 0, CloudFront
  # respeta el max-age=0 del origin y efectivamente desactiva el caché en
  # edge → cada petición va hasta S3 → TTFB ~800ms.
  # El deploy pipeline debe correr `aws cloudfront create-invalidation
  # --paths "/*"` tras el sync para que el contenido actualizado sirva
  # dentro del minuto siguiente al deploy, sin esperar el TTL.
  min_ttl     = 3600  # mínimo 1 hora en edge independientemente del origin
  default_ttl = 86400 # 1 día en edge → TTFB < 5ms en visitas repetidas
  max_ttl     = 86400

  parameters_in_cache_key_and_forwarded_to_origin {
    cookies_config {
      cookie_behavior = "none"
    }
    headers_config {
      header_behavior = "none"
    }
    query_strings_config {
      query_string_behavior = "none" # el HTML no varía por UTM/query → mayor hit ratio y menor TTFB
    }
    enable_accept_encoding_brotli = true
    enable_accept_encoding_gzip   = true
  }
}

# ==============================================================================
# CACHE POLICY - AI machine-readable files (/llms.txt, /llms-full.txt, /pricing.md)
# ==============================================================================
# Archivos pequeños, raramente actualizados → cache largo en edge (1 día) sin
# variar por cookies/headers/query strings. Crawlers de IA (Perplexity, ChatGPT,
# Claude) los consultan periódicamente; el cache reduce hits al origen S3.
# ==============================================================================

resource "aws_cloudfront_cache_policy" "ai_files" {
  count   = var.enable_ai_seo_files ? 1 : 0
  name    = "${var.project_name}-${var.environment}-${var.site}-ai-files"
  comment = "Cache policy for AI machine-readable files (llms.txt, pricing.md)"

  min_ttl     = 0
  default_ttl = 86400  # 1 día en edge
  max_ttl     = 604800 # 7 días máximo

  parameters_in_cache_key_and_forwarded_to_origin {
    cookies_config {
      cookie_behavior = "none"
    }
    headers_config {
      header_behavior = "none"
    }
    query_strings_config {
      query_string_behavior = "none"
    }
    enable_accept_encoding_brotli = true
    enable_accept_encoding_gzip   = true
  }
}

# ==============================================================================
# RESPONSE HEADERS POLICY - AI machine-readable files
# ==============================================================================
# - X-Robots-Tag: all → permite explícitamente indexación y citación por bots IA.
# - Cross-Origin-Resource-Policy: cross-origin → permite que crawlers en otros
#   orígenes (Perplexity, OpenAI) lean estos recursos sin bloqueos CORP.
# - Access-Control-Allow-Origin: * → fetch desde cualquier origen (validadores).
# Nota: el Content-Type correcto (text/plain para .txt, text/markdown para .md)
# se setea a nivel S3 object metadata durante el `aws s3 sync` del workflow.
# ==============================================================================

resource "aws_cloudfront_response_headers_policy" "ai_files_headers" {
  count   = var.create_response_headers_policies && var.enable_ai_seo_files ? 1 : 0
  name    = "${local.rhp_create_prefix}-ai-files-headers"
  comment = "Headers for AI machine-readable files (CORS + indexing hints)"

  cors_config {
    access_control_allow_credentials = false
    access_control_allow_headers {
      items = ["*"]
    }
    access_control_allow_methods {
      items = ["GET", "HEAD"]
    }
    access_control_allow_origins {
      items = ["*"]
    }
    origin_override = true
  }

  security_headers_config {
    content_type_options {
      override = true
    }
    strict_transport_security {
      access_control_max_age_sec = 63072000
      include_subdomains         = true
      preload                    = true
      override                   = true
    }
    referrer_policy {
      referrer_policy = "strict-origin-when-cross-origin"
      override        = true
    }
  }

  custom_headers_config {
    items {
      header   = "X-Robots-Tag"
      value    = "all"
      override = true
    }
    items {
      header   = "Cross-Origin-Resource-Policy"
      value    = "cross-origin"
      override = true
    }
    items {
      header   = "Permissions-Policy"
      value    = "geolocation=(), microphone=(), camera=()"
      override = true
    }
  }
}

# ==============================================================================
# CACHE POLICY - SEO files (/sitemap.xml, /robots.txt)
# ==============================================================================
# TTL corto (1h) en edge para que cambios de contenido (nuevas páginas →
# nuevo sitemap) se reflejen rápido para Googlebot/Bingbot sin depender 100%
# de la invalidación CloudFront post-deploy. Si la invalidación falla, en el
# peor caso el sitemap viejo se sirve durante 1h en vez de 1 día.
# ==============================================================================

resource "aws_cloudfront_cache_policy" "seo_files" {
  count   = var.enable_ai_seo_files ? 1 : 0
  name    = "${var.project_name}-${var.environment}-${var.site}-seo-files"
  comment = "SEO files (sitemap, robots): edge TTL 1h, Brotli/Gzip negotiation"

  min_ttl     = 0
  default_ttl = 3600 # 1 hora en edge
  max_ttl     = 3600

  parameters_in_cache_key_and_forwarded_to_origin {
    cookies_config {
      cookie_behavior = "none"
    }
    headers_config {
      header_behavior = "none"
    }
    query_strings_config {
      query_string_behavior = "none"
    }
    enable_accept_encoding_brotli = true
    enable_accept_encoding_gzip   = true
  }
}

# ==============================================================================
# RESPONSE HEADERS POLICY - SEO files
# ==============================================================================
# - X-Robots-Tag: all → explicita indexación para Googlebot/Bingbot.
# - Cache-Control 1h en browser → mismos motivos que la cache policy.
# - HSTS + content-type-options para parity con el resto del sitio.
# ==============================================================================

resource "aws_cloudfront_response_headers_policy" "seo_files_headers" {
  count   = var.create_response_headers_policies && var.enable_ai_seo_files ? 1 : 0
  name    = "${local.rhp_create_prefix}-seo-files-headers"
  comment = "Headers for sitemap.xml and robots.txt (cache 1h + indexing hints)"

  security_headers_config {
    content_type_options {
      override = true
    }
    strict_transport_security {
      access_control_max_age_sec = 63072000
      include_subdomains         = true
      preload                    = true
      override                   = true
    }
    referrer_policy {
      referrer_policy = "strict-origin-when-cross-origin"
      override        = true
    }
  }

  custom_headers_config {
    items {
      header   = "Cache-Control"
      value    = "public, max-age=3600, must-revalidate"
      override = true
    }
    items {
      header   = "X-Robots-Tag"
      value    = "all"
      override = true
    }
    items {
      header   = "Permissions-Policy"
      value    = "geolocation=(), microphone=(), camera=()"
      override = true
    }
  }
}

# ==============================================================================
# CACHE POLICY - Assets inmutables hasheados (/assets/*, /fonts/*, /icons/*)
# ==============================================================================
# Vite genera filenames con hash de contenido (ej: index-Bx7k9.js, logo-A1b2.woff2).
# Hash nuevo ⇒ objeto nuevo en S3 ⇒ NUNCA hay colisión.
# Por lo tanto el TTL puede ser de 1 año en edge Y browser sin riesgo de servir
# contenido viejo, eliminando refetches innecesarios y mejorando LCP/TTFB.
#
# A diferencia de la managed CachingOptimized (default 1 día, respeta origin),
# esta policy FUERZA min/default/max TTL a 1 año aunque el `aws s3 sync` del
# pipeline NO haya seteado `Cache-Control: max-age=31536000, immutable` en el
# metadata del objeto S3 → defensa en profundidad ante deploys mal configurados.
#
# Brotli + Gzip explícitos: el edge sirve la variante pre-comprimida según el
# Accept-Encoding del cliente. Brotli ahorra ~15-25% más que Gzip en JS/CSS/HTML.
# ==============================================================================

resource "aws_cloudfront_cache_policy" "assets_immutable" {
  name    = "${var.project_name}-${var.environment}-${var.site}-assets-immutable"
  comment = "Hashed assets: TTL 1 año en edge, Brotli/Gzip negotiation"

  min_ttl     = 31536000 # 1 año — fuerza cache aunque origin no envíe Cache-Control
  default_ttl = 31536000 # 1 año
  max_ttl     = 31536000 # 1 año (máximo permitido por CloudFront)

  parameters_in_cache_key_and_forwarded_to_origin {
    cookies_config {
      cookie_behavior = "none"
    }
    headers_config {
      header_behavior = "none"
    }
    query_strings_config {
      query_string_behavior = "none" # assets hasheados ignoran query strings → más cache hits
    }
    enable_accept_encoding_brotli = true # Brotli > Gzip en ~15-25% para JS/CSS
    enable_accept_encoding_gzip   = true # Fallback para navegadores sin Brotli
  }
}

# ==============================================================================
# RESPONSE HEADERS POLICY - Assets inmutables (Cache-Control hacia browser)
# ==============================================================================
# Complemento de la cache policy anterior: indica al browser que cachee también
# 1 año y que NO revalide (`immutable`). Sin esto, el browser revalidaría con
# If-None-Match en cada visita repetida añadiendo ~50-150ms por asset.
# ==============================================================================

resource "aws_cloudfront_response_headers_policy" "assets_immutable_headers" {
  count   = var.create_response_headers_policies ? 1 : 0
  name    = "${local.rhp_create_prefix}-assets-immutable-headers"
  comment = "Cache-Control: public, max-age=1y, immutable para assets hasheados"

  security_headers_config {
    content_type_options {
      override = true
    }
    strict_transport_security {
      access_control_max_age_sec = 63072000
      include_subdomains         = true
      preload                    = true
      override                   = true
    }
    referrer_policy {
      referrer_policy = "strict-origin-when-cross-origin"
      override        = true
    }
  }

  custom_headers_config {
    items {
      header   = "Cache-Control"
      value    = "public, max-age=31536000, immutable"
      override = true
    }
    items {
      header   = "Cross-Origin-Resource-Policy"
      value    = "cross-origin"
      override = true
    }
    items {
      header   = "Permissions-Policy"
      value    = "geolocation=(), microphone=(), camera=()"
      override = true
    }
  }
}

# ==============================================================================
# RESPONSE HEADERS POLICY - Fuentes inmutables (CORS + Cache-Control 1 año)
# ==============================================================================
# Fuentes Inter en /fonts/inter-v20-latin-*.woff2 son inmutables por filename
# estable + revisión (v20). El preload del Link header (security_headers policy)
# las descarga en paralelo con el CSS; este Cache-Control evita refetch.
# ==============================================================================

resource "aws_cloudfront_response_headers_policy" "fonts_immutable_headers" {
  count   = var.create_response_headers_policies ? 1 : 0
  name    = "${local.rhp_create_prefix}-fonts-immutable-headers"
  comment = "CORS + Cache-Control 1 año immutable para fuentes"

  cors_config {
    access_control_allow_credentials = false
    access_control_allow_headers {
      items = ["*"]
    }
    access_control_allow_methods {
      items = ["GET", "HEAD"]
    }
    access_control_allow_origins {
      items = ["*"]
    }
    origin_override = true
  }

  security_headers_config {
    content_type_options {
      override = true
    }
    strict_transport_security {
      access_control_max_age_sec = 63072000
      include_subdomains         = true
      preload                    = true
      override                   = true
    }
    referrer_policy {
      referrer_policy = "strict-origin-when-cross-origin"
      override        = true
    }
  }

  custom_headers_config {
    items {
      header   = "Cache-Control"
      value    = "public, max-age=31536000, immutable"
      override = true
    }
    items {
      header   = "Permissions-Policy"
      value    = "geolocation=(), microphone=(), camera=()"
      override = true
    }
  }
}

# ==============================================================================
# CLOUDFRONT DISTRIBUTION
# ==============================================================================

resource "aws_cloudfront_distribution" "cdn" {
  enabled             = true
  is_ipv6_enabled     = true
  comment             = "${var.project_name} ${var.environment} ${var.site} - Web Distribution"
  default_root_object = "index.html"
  http_version        = "http2and3"      # HTTP/3 (QUIC) → reduce RTT hasta 30%
  price_class         = "PriceClass_All" # Incluye nodos en São Paulo y Buenos Aires

  # ── Aliases ───────────────────────────────────────────────────────────────
  # - apex (+ www si redirect_www): tráfico real del sitio.
  # - alt_domain_host (+ www): dominio alternativo que SOLO se acepta para que la
  #   función viewer-request lo redirija 301 al canónico (no sirve contenido).
  # El certificado ACM debe cubrir TODOS estos dominios.
  aliases = var.enable_domain ? compact(concat(
    [var.domain_name],
    var.redirect_www && var.www_domain_name != "" ? [var.www_domain_name] : [],
    var.alt_domain_host != "" ? [var.alt_domain_host] : [],
    var.alt_www_domain_host != "" ? [var.alt_www_domain_host] : [],
  )) : []

  origin {
    domain_name              = var.bucket_domain_name
    origin_id                = "S3-${var.bucket_name}"
    origin_access_control_id = aws_cloudfront_origin_access_control.oac.id

    # Origin Shield: capa de caché extra entre edge y S3.
    dynamic "origin_shield" {
      for_each = var.enable_origin_shield ? [1] : []
      content {
        enabled              = true
        origin_shield_region = "us-east-1"
      }
    }
  }

  default_cache_behavior {
    target_origin_id       = "S3-${var.bucket_name}"
    viewer_protocol_policy = "redirect-to-https"
    cached_methods         = ["GET", "HEAD"]
    allowed_methods        = ["GET", "HEAD"]
    compress               = true
    # html_swr: cache policy personalizada — edge TTL 1 día, browser revalida siempre.
    # El browser recibe "no-cache, must-revalidate" (response headers policy),
    # pero el edge sirve desde caché hasta que venza el TTL de 86400s.
    cache_policy_id            = aws_cloudfront_cache_policy.html_swr.id
    response_headers_policy_id = local.rhp_security_headers_id

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.rewrite_uri.arn
    }

    # ✅ NUEVO — Elimina header Server en cada respuesta
    function_association {
      event_type   = "viewer-response"
      function_arn = aws_cloudfront_function.remove_server_header.arn
    }
  }

  # ── Behavior 0: /sw.js — NUNCA cachear ──────────────────────────────────────
  # El Service Worker controla la caché offline de toda la SPA. Si CloudFront
  # o el browser lo cachean, usuarios con SW antiguo quedan "congelados" y
  # no reciben actualizaciones hasta que expira el caché.
  # CachingDisabled garantiza que siempre se sirve la versión más reciente.
  # compress=true: Brotli/Gzip negotiation por Accept-Encoding del cliente
  # (ahorra ~60-70% en el JS del SW; los browsers modernos manejan SW comprimido
  # sin problemas).
  ordered_cache_behavior {
    path_pattern               = "/sw.js"
    target_origin_id           = "S3-${var.bucket_name}"
    viewer_protocol_policy     = "redirect-to-https"
    cached_methods             = ["GET", "HEAD"]
    allowed_methods            = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = local.caching_disabled_policy_id # CachingDisabled
    response_headers_policy_id = local.rhp_security_headers_id

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.rewrite_uri.arn
    }
  }

  # ── Behavior 1: /assets/* ────────────────────────────────────────────────────
  # Assets con hash de contenido en el nombre (Vite: index-Bx7k9.js).
  # Cache policy `assets_immutable` fuerza TTL 1 año en edge (ignora origin).
  # Response policy añade `Cache-Control: public, max-age=31536000, immutable`
  # → el browser tampoco revalida en visitas repetidas (ahorra 50-150ms/asset).
  # Brotli + Gzip habilitados explícitamente.
  ordered_cache_behavior {
    path_pattern               = "/assets/*"
    target_origin_id           = "S3-${var.bucket_name}"
    viewer_protocol_policy     = "redirect-to-https"
    cached_methods             = ["GET", "HEAD"]
    allowed_methods            = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = aws_cloudfront_cache_policy.assets_immutable.id
    response_headers_policy_id = local.rhp_assets_immutable_id

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.rewrite_uri.arn
    }
  }

  # ── Behavior 2: /fonts/* ─────────────────────────────────────────────────────
  # Fuentes Inter (filename estable con revisión v20). Cache 1 año en edge +
  # browser, CORS para que cualquier origen pueda cargarlas.
  ordered_cache_behavior {
    path_pattern               = "/fonts/*"
    target_origin_id           = "S3-${var.bucket_name}"
    viewer_protocol_policy     = "redirect-to-https"
    cached_methods             = ["GET", "HEAD"]
    allowed_methods            = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = aws_cloudfront_cache_policy.assets_immutable.id
    response_headers_policy_id = local.rhp_fonts_immutable_id

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.rewrite_uri.arn
    }
  }

  # ── Behavior 3: /images/* ────────────────────────────────────────────────────
  # Imágenes estáticas SIN hash en el nombre (no inmutables).
  # CachingOptimized las cachea en edge; la invalidación manual
  # o el versionado de la URL (ej: ?v=2) es responsabilidad del deploy.
  ordered_cache_behavior {
    path_pattern               = "/images/*"
    target_origin_id           = "S3-${var.bucket_name}"
    viewer_protocol_policy     = "redirect-to-https"
    cached_methods             = ["GET", "HEAD"]
    allowed_methods            = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = local.common_cache_policy_id # CachingOptimized
    response_headers_policy_id = local.rhp_static_assets_headers_id

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.rewrite_uri.arn
    }
  }

  # ── Behavior 4: /icons/* ─────────────────────────────────────────────────────
  # Íconos SVG/PNG estáticos — misma estrategia que /images/*.
  ordered_cache_behavior {
    path_pattern               = "/icons/*"
    target_origin_id           = "S3-${var.bucket_name}"
    viewer_protocol_policy     = "redirect-to-https"
    cached_methods             = ["GET", "HEAD"]
    allowed_methods            = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = local.common_cache_policy_id # CachingOptimized
    response_headers_policy_id = local.rhp_static_assets_headers_id

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.rewrite_uri.arn
    }
  }

  # ── Behavior 5-9: AI/well-known machine-readable files ──────────────────────
  # `/llms.txt`, `/llms-full.txt`, `/pricing.md`, `/.well-known/ai-plugin.json`,
  # `/.well-known/security.txt` — descubrimiento por crawlers AI y validadores.
  # CloudFront no soporta `,` ni brace expansion en path_pattern; un behavior
  # por archivo es la opción explícita y auditable.
  # Todo este bloque (behaviors 5-11) queda detrás de var.enable_ai_seo_files:
  # admin e intranet son SPAs privadas (IP-whitelisted/SSO) sin nada que
  # indexar ni citar, así que no necesitan estos archivos ni las cache/response
  # headers policies asociadas (ver variable enable_ai_seo_files más arriba).
  dynamic "ordered_cache_behavior" {
    for_each = var.enable_ai_seo_files ? [1] : []
    content {
      path_pattern               = "/llms.txt"
      target_origin_id           = "S3-${var.bucket_name}"
      viewer_protocol_policy     = "redirect-to-https"
      cached_methods             = ["GET", "HEAD"]
      allowed_methods            = ["GET", "HEAD"]
      compress                   = true
      cache_policy_id            = aws_cloudfront_cache_policy.ai_files[0].id
      response_headers_policy_id = local.rhp_ai_files_headers_id

      function_association {
        event_type   = "viewer-request"
        function_arn = aws_cloudfront_function.rewrite_uri.arn
      }

      # Añade charset=UTF-8 al Content-Type (text/plain) para que crawlers IA
      # y navegadores interpreten correctamente los caracteres del archivo.
      function_association {
        event_type   = "viewer-response"
        function_arn = aws_cloudfront_function.remove_server_header.arn
      }
    }
  }

  dynamic "ordered_cache_behavior" {
    for_each = var.enable_ai_seo_files ? [1] : []
    content {
      path_pattern               = "/llms-full.txt"
      target_origin_id           = "S3-${var.bucket_name}"
      viewer_protocol_policy     = "redirect-to-https"
      cached_methods             = ["GET", "HEAD"]
      allowed_methods            = ["GET", "HEAD"]
      compress                   = true
      cache_policy_id            = aws_cloudfront_cache_policy.ai_files[0].id
      response_headers_policy_id = local.rhp_ai_files_headers_id

      function_association {
        event_type   = "viewer-request"
        function_arn = aws_cloudfront_function.rewrite_uri.arn
      }

      function_association {
        event_type   = "viewer-response"
        function_arn = aws_cloudfront_function.remove_server_header.arn
      }
    }
  }

  dynamic "ordered_cache_behavior" {
    for_each = var.enable_ai_seo_files ? [1] : []
    content {
      path_pattern               = "/pricing.md"
      target_origin_id           = "S3-${var.bucket_name}"
      viewer_protocol_policy     = "redirect-to-https"
      cached_methods             = ["GET", "HEAD"]
      allowed_methods            = ["GET", "HEAD"]
      compress                   = true
      cache_policy_id            = aws_cloudfront_cache_policy.ai_files[0].id
      response_headers_policy_id = local.rhp_ai_files_headers_id

      function_association {
        event_type   = "viewer-request"
        function_arn = aws_cloudfront_function.rewrite_uri.arn
      }

      function_association {
        event_type   = "viewer-response"
        function_arn = aws_cloudfront_function.remove_server_header.arn
      }
    }
  }

  dynamic "ordered_cache_behavior" {
    for_each = var.enable_ai_seo_files ? [1] : []
    content {
      path_pattern               = "/.well-known/ai-plugin.json"
      target_origin_id           = "S3-${var.bucket_name}"
      viewer_protocol_policy     = "redirect-to-https"
      cached_methods             = ["GET", "HEAD"]
      allowed_methods            = ["GET", "HEAD"]
      compress                   = true
      cache_policy_id            = aws_cloudfront_cache_policy.ai_files[0].id
      response_headers_policy_id = local.rhp_ai_files_headers_id

      function_association {
        event_type   = "viewer-request"
        function_arn = aws_cloudfront_function.rewrite_uri.arn
      }

      function_association {
        event_type   = "viewer-response"
        function_arn = aws_cloudfront_function.remove_server_header.arn
      }
    }
  }

  dynamic "ordered_cache_behavior" {
    for_each = var.enable_ai_seo_files ? [1] : []
    content {
      path_pattern               = "/.well-known/security.txt"
      target_origin_id           = "S3-${var.bucket_name}"
      viewer_protocol_policy     = "redirect-to-https"
      cached_methods             = ["GET", "HEAD"]
      allowed_methods            = ["GET", "HEAD"]
      compress                   = true
      cache_policy_id            = aws_cloudfront_cache_policy.ai_files[0].id
      response_headers_policy_id = local.rhp_ai_files_headers_id

      function_association {
        event_type   = "viewer-request"
        function_arn = aws_cloudfront_function.rewrite_uri.arn
      }

      function_association {
        event_type   = "viewer-response"
        function_arn = aws_cloudfront_function.remove_server_header.arn
      }
    }
  }

  # ── Behavior 10/11: SEO files (sitemap*.xml, robots.txt) ────────────────────
  # TTL 1h en edge para reflejar cambios del catálogo a Googlebot/Bingbot sin
  # depender 100% de la invalidación post-deploy. remove_server_header fuerza
  # charset=UTF-8 en el Content-Type (text/xml para sitemap, text/plain para robots).
  #
  # El patrón /sitemap*.xml cubre tanto un sitemap único (/sitemap.xml) como un
  # sitemap index con sub-sitemaps (/sitemap-index.xml, /sitemap-courses.xml,
  # /sitemap-0.xml, etc.). Sin el wildcard, los sub-sitemaps caían al behavior por
  # defecto (HTML, TTL 1 día, sin X-Robots-Tag: all) → los cambios de catálogo
  # tardaban hasta 1 día en verse y sin la pista explícita de indexación.
  # Nota: el wildcard de CloudFront no cubre .xml.gz; si en el futuro se usan
  # sitemaps comprimidos en disco, añadir un patrón aparte.
  dynamic "ordered_cache_behavior" {
    for_each = var.enable_ai_seo_files ? [1] : []
    content {
      path_pattern               = "/sitemap*.xml"
      target_origin_id           = "S3-${var.bucket_name}"
      viewer_protocol_policy     = "redirect-to-https"
      cached_methods             = ["GET", "HEAD"]
      allowed_methods            = ["GET", "HEAD"]
      compress                   = true
      cache_policy_id            = aws_cloudfront_cache_policy.seo_files[0].id
      response_headers_policy_id = local.rhp_seo_files_headers_id

      function_association {
        event_type   = "viewer-request"
        function_arn = aws_cloudfront_function.rewrite_uri.arn
      }

      function_association {
        event_type   = "viewer-response"
        function_arn = aws_cloudfront_function.remove_server_header.arn
      }
    }
  }

  dynamic "ordered_cache_behavior" {
    for_each = var.enable_ai_seo_files ? [1] : []
    content {
      path_pattern               = "/robots.txt"
      target_origin_id           = "S3-${var.bucket_name}"
      viewer_protocol_policy     = "redirect-to-https"
      cached_methods             = ["GET", "HEAD"]
      allowed_methods            = ["GET", "HEAD"]
      compress                   = true
      cache_policy_id            = aws_cloudfront_cache_policy.seo_files[0].id
      response_headers_policy_id = local.rhp_seo_files_headers_id

      function_association {
        event_type   = "viewer-request"
        function_arn = aws_cloudfront_function.rewrite_uri.arn
      }

      function_association {
        event_type   = "viewer-response"
        function_arn = aws_cloudfront_function.remove_server_header.arn
      }
    }
  }

  restrictions {
    geo_restriction {
      restriction_type = var.geo_restriction_type
      locations        = var.geo_restriction_type != "none" ? var.geo_restriction_locations : []
    }
  }

  viewer_certificate {
    acm_certificate_arn            = var.enable_domain ? var.certificate_arn : null
    ssl_support_method             = var.enable_domain ? "sni-only" : null
    minimum_protocol_version       = "TLSv1.2_2021"
    cloudfront_default_certificate = !var.enable_domain
  }

  # NOTA DE SEGURIDAD: TLSv1.2_2021 es la política de seguridad recomendada
  # por AWS y soporta TLS 1.2 + TLS 1.3 (rejecta TLS 1.0/1.1).

  # ── Custom error responses ─────────────────────────────────────────────────
  # SPA: 403/404 de S3 sirven /index.html con status 200 para que React Router
  # resuelva la ruta. Red de seguridad para lo que rewrite_uri no reescriba.

  custom_error_response {
    error_code            = 403
    response_code         = 200
    response_page_path    = "/index.html"
    error_caching_min_ttl = 10
  }

  custom_error_response {
    error_code            = 404
    response_code         = 200
    response_page_path    = "/index.html"
    error_caching_min_ttl = 10
  }

  dynamic "logging_config" {
    for_each = var.enable_logging && var.logging_bucket != "" ? [1] : []
    content {
      bucket          = var.logging_bucket
      prefix          = "cloudfront/"
      include_cookies = false
    }
  }

  tags = merge(local.default_tags, {
    Name = "${var.project_name}-${var.environment}-${var.site}-cdn"
  })
}

# ==============================================================================
# S3 BUCKET POLICY - Permite acceso solo desde CloudFront
# ==============================================================================

resource "aws_s3_bucket_policy" "cloudfront_access" {
  bucket = var.bucket_name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "AllowCloudFrontServicePrincipal"
        Effect = "Allow"
        Principal = {
          Service = "cloudfront.amazonaws.com"
        }
        Action   = "s3:GetObject"
        Resource = "${var.bucket_arn}/*"
        Condition = {
          StringEquals = {
            "AWS:SourceArn" = aws_cloudfront_distribution.cdn.arn
          }
        }
      }
    ]
  })

  depends_on = [aws_cloudfront_distribution.cdn]
}

# ==============================================================================
# OUTPUTS
# ==============================================================================

output "distribution_id" {
  description = "ID de la distribución CloudFront"
  value       = aws_cloudfront_distribution.cdn.id
}

output "distribution_domain" {
  description = "Dominio de CloudFront"
  value       = aws_cloudfront_distribution.cdn.domain_name
}

output "distribution_arn" {
  description = "ARN de la distribución"
  value       = aws_cloudfront_distribution.cdn.arn
}

output "distribution_zone_id" {
  description = "Hosted zone ID fijo de CloudFront (para registros ALIAS)"
  value       = aws_cloudfront_distribution.cdn.hosted_zone_id
}

output "cloudfront_url" {
  description = "URL completa de CloudFront"
  value       = var.enable_domain ? "https://${var.domain_name}" : "https://${aws_cloudfront_distribution.cdn.domain_name}"
}
