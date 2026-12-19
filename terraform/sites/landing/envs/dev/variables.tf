# ==============================================================================
# VARIABLES DEL STACK
# ==============================================================================
# Este archivo es idéntico en todos los sitios y ambientes
# (sites/<site>/envs/<env>). Lo que cambia entre ellos va en terraform.tfvars
# (ver terraform.tfvars.example).

# ── General ───────────────────────────────────────────────────────────────────

variable "project_name" {
  type        = string
  description = "Nombre corto del proyecto/organización. Prefijo de todos los recursos (ej: miempresa)."

  validation {
    condition     = can(regex("^[a-z0-9-]+$", var.project_name))
    error_message = "project_name solo admite minúsculas, números y guiones (se usa en nombres de buckets S3)."
  }
}

variable "environment" {
  type        = string
  description = "Ambiente de despliegue: dev, uat o prod."

  validation {
    condition     = contains(["dev", "uat", "prod"], var.environment)
    error_message = "environment debe ser dev, uat o prod."
  }
}

variable "site" {
  type        = string
  description = "Nombre del sitio (ej: landing, admin, intranet). Bucket resultante: {project_name}-{environment}-{site}."
}

variable "aws_region" {
  type        = string
  default     = "us-east-1"
  description = "Región de AWS. Debe ser us-east-1: CloudFront solo acepta certificados ACM de esa región."
}

# ── Dominio propio (DNS externo, sin Route53) ─────────────────────────────────
# Sin dominio, el sitio se sirve en la URL *.cloudfront.net. Con dominio:
#   1. enable_domain = true, domain_validated = false → apply. Crear en el DNS
#      los CNAME del output acm_validation_records.
#   2. domain_validated = true → apply. Crear en el DNS los registros del
#      output dns_records (dominio → CloudFront).

variable "enable_domain" {
  type        = bool
  default     = false
  description = "Usar un dominio propio con certificado ACM. false = solo URL *.cloudfront.net."
}

variable "domain_name" {
  type        = string
  default     = ""
  description = "Dominio completo del sitio (ej: dev.admin.example.com)."
}

variable "domain_validated" {
  type        = bool
  default     = false
  description = "Poner true cuando los CNAME de validación ya existan en el DNS: espera el certificado y lo asocia a CloudFront."
}

variable "redirect_www" {
  type        = bool
  default     = false
  description = "Incluir www.<dominio> en el certificado y redirigirlo 301 al dominio sin www. Solo para el apex."
}

variable "alt_domain_name" {
  type        = string
  default     = ""
  description = "Dominio alternativo (y su www) a redirigir 301 al dominio principal (ej: example.net). Vacío = desactivado."
}

# ── S3 ────────────────────────────────────────────────────────────────────────

variable "enable_versioning" {
  type        = bool
  default     = true
  description = "Versionado del bucket. false = un delete o 'aws s3 sync --delete' es inmediato e irreversible."
}

variable "enable_lifecycle_rules" {
  type        = bool
  default     = true
  description = "Reglas de lifecycle para versiones no actuales (STANDARD_IA → GLACIER → expiración)."
}

variable "noncurrent_version_transition_days" {
  type        = number
  default     = 30
  description = "Días hasta mover versiones no actuales a STANDARD_IA."
}

variable "noncurrent_version_expiration_days" {
  type        = number
  default     = 120
  description = "Días hasta expirar versiones no actuales. Debe ser > noncurrent_version_transition_days + 60."
}

variable "enable_logging" {
  type        = bool
  default     = false
  description = "Logs de acceso de S3 y CloudFront en un bucket de logs (costo extra)."
}

variable "enable_redirect" {
  type        = bool
  default     = false
  description = "Crear un bucket S3 público mínimo que redirige 301 al dominio del sitio. Requiere enable_domain = true."
}

# ── CloudFront ────────────────────────────────────────────────────────────────

variable "geo_restriction_type" {
  type        = string
  default     = "none"
  description = "Restricción geográfica: none, whitelist o blacklist."
}

variable "geo_restriction_locations" {
  type        = list(string)
  default     = []
  description = "Códigos ISO 3166-1 alpha-2 para la restricción geográfica (ej: [\"KP\", \"IR\"])."
}

variable "enable_origin_shield" {
  type        = bool
  default     = false
  description = "Origin Shield (capa de caché extra). Activar cuando el tráfico lo justifique."
}

variable "enable_marketing_csp" {
  type        = bool
  default     = false
  description = "Permitir en la CSP los orígenes de GTM, GA4, Tag Assistant y Microsoft Clarity."
}

variable "api_origin" {
  type        = string
  default     = ""
  description = "Origen HTTPS de la API backend para connect-src de la CSP (ej: https://api.miempresa.com). Vacío = ninguno."
}

variable "extra_connect_src" {
  type        = list(string)
  default     = []
  description = "Orígenes adicionales para connect-src de la CSP."
}

variable "preload_fonts" {
  type        = list(string)
  default     = []
  description = "Fuentes .woff2 críticas a precargar vía header Link (ej: [\"/fonts/inter-latin-regular.woff2\"])."
}

variable "enable_ai_seo_files" {
  type        = bool
  default     = false
  description = "Behaviors y policies para llms.txt, sitemap*.xml, robots.txt y .well-known/*. Solo en sitios públicos."
}

variable "reuse_headers_policies_from_site" {
  type        = string
  default     = ""
  description = "Nombre de otro sitio del mismo ambiente cuyas 7 response headers policies se reutilizan (ej: admin). Vacío = este sitio crea las suyas. AWS limita estas policies por cuenta."
}

# ── CI/CD ─────────────────────────────────────────────────────────────────────

variable "create_build_secret" {
  type        = bool
  default     = true
  description = "Crear un secret en Secrets Manager con el .env de build del sitio (lo lee el pipeline antes de compilar)."
}

variable "create_deployer_access_key" {
  type        = bool
  default     = false
  description = "Crear Access Key para el usuario IAM deployer. La clave secreta queda en el estado: activar solo con backend remoto cifrado."
}
