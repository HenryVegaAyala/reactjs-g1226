# ==============================================================================
# MÓDULO S3 - Bucket Web Único
# ==============================================================================

variable "project_name" {
  type        = string
  description = "Nombre del proyecto"
}

variable "environment" {
  type        = string
  description = "Ambiente de despliegue"
}

variable "site" {
  type        = string
  description = "Nombre del sitio (landing, intranet, blog, admin)"
}

variable "bucket_name" {
  type        = string
  description = "Nombre del bucket web (patrón: {org}-{env}-{site})"
}

variable "enable_logging" {
  type        = bool
  default     = false
  description = "Habilitar logging de acceso S3"
}

variable "logs_bucket_name" {
  type        = string
  default     = ""
  description = "Override del nombre del bucket de logs. Por defecto: {project}-{env}-{site}-logs."
}

variable "enable_lifecycle_rules" {
  type        = bool
  default     = true
  description = "Habilitar reglas de ciclo de vida"
}

# ==============================================================================
# VERSIONING
# ==============================================================================
# Con enable_versioning = false (admin, intranet): un DELETE o un `aws s3 sync
# --delete` borra el objeto de inmediato y sin recuperación — no hay versión
# anterior que restaurar. force_destroy sigue en false en prod (var.environment
# == "dev"), así que un `terraform destroy` fallará igual si el bucket no está
# vacío: para vaciarlo a mano antes de destruirlo, `aws s3 rm s3://<bucket>/
# --recursive`. Ese comando es la única forma de "eliminar todo el contenido
# subido" — Terraform no lo hace por vos.
# Con enable_versioning = true (default, landing): las reglas de
# noncurrent_version_* de abajo sí aplican.

variable "enable_versioning" {
  type        = bool
  default     = true
  description = "Habilitar versionado S3. false en sitios donde no se necesita rollback por versión (admin, intranet): sin versioning los deletes son inmediatos e irreversibles, y las reglas de lifecycle sobre noncurrent versions no se crean (no tendrían efecto)."
}

variable "noncurrent_version_expiration_days" {
  type        = number
  default     = 120
  description = "Días para eliminar versiones no actuales. Debe ser mayor que noncurrent_version_transition_days + 60."
}

variable "noncurrent_version_transition_days" {
  type        = number
  default     = 30
  description = "Días para transición a STANDARD_IA (a +60 días pasan a GLACIER)"
}

variable "orphan_assets_expiration_days" {
  type        = number
  default     = 7
  description = "Días para expirar objetos huérfanos bajo assets/ y fonts/ (no re-subidos por el último deploy). Ventana de gracia para clientes con HTML cacheado pre-deploy."
}

# Esta regla borra por EDAD del objeto (LastModified), no por "¿sigue
# referenciado por el build actual?": si el sitio pasa más de
# orphan_assets_expiration_days sin un deploy nuevo (nada lo re-sube y le
# renueva el LastModified), sus assets/fonts SIGUEN VIVOS se borran igual —
# el sitio se rompe solo, sin que nadie haya desplegado nada. Poner
# enable_orphan_expiration = false donde los deploys puedan quedar
# inactivos más de esa ventana (los assets del build vigente se borrarían).
variable "enable_orphan_expiration" {
  type        = bool
  default     = false
  description = "Habilitar el borrado automático de objetos huérfanos bajo assets/ y fonts/ por antigüedad. false = nunca se borran solos (limpieza queda 100% a cargo del deploy pipeline o de un proceso manual); evita el riesgo de borrar assets que siguen en uso solo porque no hubo un deploy reciente."
}

# ==============================================================================
# REDIRECT S3 → CloudFront
# ==============================================================================

variable "enable_redirect" {
  type        = bool
  default     = false
  description = "Habilitar bucket S3 de redirect 301 hacia el dominio CloudFront"
}

variable "redirect_target_domain" {
  type        = string
  default     = ""
  description = "Dominio de destino del redirect 301 (ej: dev.landing.example.com)"
}

# ==============================================================================
# LOCALS
# ==============================================================================

locals {
  default_tags = {
    Environment = var.environment
    ManagedBy   = "Terraform"
    Project     = var.project_name
    Module      = "s3"
  }
}

# ==============================================================================
# S3 BUCKET WEB PRIVADO
# ==============================================================================

resource "aws_s3_bucket" "web" {
  bucket        = var.bucket_name
  force_destroy = var.environment == "dev"
  tags          = merge(local.default_tags, { Name = var.bucket_name, BucketType = "web" })
}

resource "aws_s3_bucket_server_side_encryption_configuration" "encrypt" {
  bucket = aws_s3_bucket.web.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_versioning" "versioning" {
  # Sin este recurso el bucket se crea sin versioning tocar (estado por
  # defecto de S3). "Disabled" no es un status válido para esta API — una vez
  # creado el recurso con status="Enabled", solo puede pasar a "Suspended",
  # nunca desactivarse del todo; por eso se controla con count en vez de con
  # el propio status.
  count  = var.enable_versioning ? 1 : 0
  bucket = aws_s3_bucket.web.id

  versioning_configuration {
    status = "Enabled"
    # MFA Delete debe habilitarse manualmente vía AWS CLI para producción:
    # aws s3api put-bucket-versioning --bucket BUCKET_NAME --versioning-configuration Status=Enabled,MFADelete=Enabled --mfa "SERIAL TOKEN"
  }
}

resource "aws_s3_bucket_public_access_block" "public_access" {
  bucket                  = aws_s3_bucket.web.id
  block_public_acls       = true
  ignore_public_acls      = true
  block_public_policy     = true
  restrict_public_buckets = true
}

# ==============================================================================
# ARCHIVO index.html INICIAL
# ==============================================================================

resource "aws_s3_object" "index_html" {
  bucket       = aws_s3_bucket.web.id
  key          = "index.html"
  content_type = "text/html"
  content      = <<-HTML
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${var.project_name} - ${var.environment}</title>
      <style>
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          max-width: 900px;
          margin: 50px auto;
          padding: 30px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }
        .container {
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
          border-radius: 20px;
          padding: 30px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        }
        h1 {
          margin-top: 0;
          font-size: 2.5em;
          text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }
        .success { color: #4ade80; font-weight: bold; }
        .info {
          background: rgba(255, 255, 255, 0.15);
          padding: 20px;
          border-radius: 10px;
          margin: 20px 0;
          border-left: 4px solid #4ade80;
        }
        .info p { margin: 10px 0; }
        .badge {
          display: inline-block;
          padding: 5px 15px;
          background: rgba(74, 222, 128, 0.2);
          border-radius: 20px;
          font-size: 0.9em;
          margin: 5px;
        }
        hr {
          border: none;
          border-top: 1px solid rgba(255, 255, 255, 0.2);
          margin: 30px 0;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>✅ ${upper(var.project_name)} Web App</h1>
        <div class="info">
          <p><strong>🏷️ Proyecto:</strong> ${var.project_name}</p>
          <p><strong>🌍 Environment:</strong> <span class="badge">${var.environment}</span></p>
          <p><strong>🪣 Bucket:</strong> ${var.bucket_name}</p>
          <p><strong>🔒 Security:</strong> <span class="success">✅ CloudFront CDN + HTTPS</span></p>
          <p><strong>🔐 Encryption:</strong> <span class="success">AES-256</span></p>
        </div>
        <p>✨ Esta es tu aplicación web. Despliega tu código aquí.</p>
        <hr>
        <small>🤖 Managed by Terraform | ${var.project_name} Platform</small>
      </div>
    </body>
    </html>
  HTML
}

# ==============================================================================
# BUCKET DE LOGS
# ==============================================================================

resource "aws_s3_bucket" "logs" {
  count         = var.enable_logging ? 1 : 0
  bucket        = var.logs_bucket_name != "" ? var.logs_bucket_name : "${var.project_name}-${var.environment}-${var.site}-logs"
  force_destroy = var.environment == "dev"
  tags          = merge(local.default_tags, { Name = "${var.project_name}-${var.environment}-logs", BucketType = "logs" })
}

resource "aws_s3_bucket_server_side_encryption_configuration" "logs_encrypt" {
  count  = var.enable_logging ? 1 : 0
  bucket = aws_s3_bucket.logs[0].id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_ownership_controls" "logs_ownership" {
  count  = var.enable_logging ? 1 : 0
  bucket = aws_s3_bucket.logs[0].id

  rule {
    object_ownership = "BucketOwnerPreferred"
  }
}

resource "aws_s3_bucket_public_access_block" "logs_private" {
  count  = var.enable_logging ? 1 : 0
  bucket = aws_s3_bucket.logs[0].id

  block_public_acls       = true
  ignore_public_acls      = true
  block_public_policy     = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_acl" "logs_acl" {
  count = var.enable_logging ? 1 : 0

  depends_on = [
    aws_s3_bucket_ownership_controls.logs_ownership,
    aws_s3_bucket_public_access_block.logs_private
  ]

  bucket = aws_s3_bucket.logs[0].id
  acl    = "log-delivery-write"
}

resource "aws_s3_bucket_lifecycle_configuration" "logs_cleanup" {
  count  = var.enable_logging ? 1 : 0
  bucket = aws_s3_bucket.logs[0].id

  rule {
    id     = "delete-old-logs"
    status = "Enabled"
    filter {}
    expiration { days = 90 }
    noncurrent_version_expiration { noncurrent_days = 30 }
  }
}

resource "aws_s3_bucket_logging" "logging" {
  count         = var.enable_logging ? 1 : 0
  bucket        = aws_s3_bucket.web.id
  target_bucket = aws_s3_bucket.logs[0].id
  target_prefix = "web/"

  depends_on = [aws_s3_bucket_acl.logs_acl]
}

# ==============================================================================
# LIFECYCLE POLICIES
# ==============================================================================

resource "aws_s3_bucket_lifecycle_configuration" "lifecycle" {
  count  = var.enable_lifecycle_rules ? 1 : 0
  bucket = aws_s3_bucket.web.id

  lifecycle {
    # GLACIER transition = transition_days + 60. Expiration debe ser posterior
    # para evitar que AWS rechace la configuración por conflicto de reglas.
    # Solo aplica con versioning activo — sin versioning nunca hay noncurrent
    # versions y estos dos valores no se usan.
    precondition {
      condition     = !var.enable_versioning || var.noncurrent_version_expiration_days > var.noncurrent_version_transition_days + 60
      error_message = "noncurrent_version_expiration_days (${var.noncurrent_version_expiration_days}) debe ser mayor que noncurrent_version_transition_days + 60 (${var.noncurrent_version_transition_days + 60})."
    }
  }

  # Reglas sobre noncurrent versions: sin versioning (enable_versioning =
  # false) nunca existen noncurrent versions, así que estas reglas no
  # tendrían ningún efecto — se omiten en vez de crear config muerta.
  dynamic "rule" {
    for_each = var.enable_versioning ? [1] : []
    content {
      id     = "transition-old-versions"
      status = "Enabled"
      filter {}

      noncurrent_version_transition {
        noncurrent_days = var.noncurrent_version_transition_days
        storage_class   = "STANDARD_IA"
      }

      noncurrent_version_transition {
        noncurrent_days = var.noncurrent_version_transition_days + 60
        storage_class   = "GLACIER"
      }
    }
  }

  dynamic "rule" {
    for_each = var.enable_versioning ? [1] : []
    content {
      id     = "delete-old-versions"
      status = "Enabled"
      filter {}
      noncurrent_version_expiration { noncurrent_days = var.noncurrent_version_expiration_days }
    }
  }

  rule {
    id     = "delete-incomplete-uploads"
    status = "Enabled"
    filter {}
    abort_incomplete_multipart_upload { days_after_initiation = 7 }
  }

  # Huérfanos de bundles: assets/ y fonts/ son inmutables (max-age=1y) y el
  # deploy hace `aws s3 sync` (re-sube por mtime), así que los que siguen en
  # uso renuevan su LastModified cada deploy. Los huérfanos no se tocan y
  # expiran después del período de gracia.
  # Con enable_versioning=false esto borra el objeto de inmediato (sin
  # versioning no hay delete marker que crear). Con versioning=true, esta
  # "expiración" solo convierte el actual en noncurrent — el borrado real de
  # esos bytes depende de la regla delete-old-versions de arriba.
  # RIESGO (ver enable_orphan_expiration): borra por EDAD, no por "¿el build
  # actual lo referencia?". Un sitio sin deploys por más de
  # orphan_assets_expiration_days pierde sus propios assets/fonts en uso.
  dynamic "rule" {
    for_each = var.enable_orphan_expiration ? [1] : []
    content {
      id     = "expire-orphan-assets"
      status = "Enabled"
      filter { prefix = "assets/" }
      expiration { days = var.orphan_assets_expiration_days }
    }
  }

  dynamic "rule" {
    for_each = var.enable_orphan_expiration ? [1] : []
    content {
      id     = "expire-orphan-fonts"
      status = "Enabled"
      filter { prefix = "fonts/" }
      expiration { days = var.orphan_assets_expiration_days }
    }
  }
}

# ==============================================================================
# BUCKET S3 REDIRECT - Redirige URL directa de S3 → CloudFront (301)
# ==============================================================================
# Este bucket es público SOLO para emitir un HTTP 301. No contiene contenido.
# Su único propósito es redirigir peticiones directas al dominio de CloudFront.
# Aplica cuando enable_redirect = true y se conoce el dominio de destino.

resource "aws_s3_bucket" "redirect" {
  count         = var.enable_redirect ? 1 : 0
  bucket        = "${var.bucket_name}-redirect"
  force_destroy = var.environment == "dev"
  tags          = merge(local.default_tags, { Name = "${var.bucket_name}-redirect", BucketType = "redirect" })
}

# El bucket de redirect necesita acceso público para servir el redirect HTTP
resource "aws_s3_bucket_public_access_block" "redirect_public" {
  count  = var.enable_redirect ? 1 : 0
  bucket = aws_s3_bucket.redirect[0].id

  block_public_acls       = false
  ignore_public_acls      = false
  block_public_policy     = false
  restrict_public_buckets = false
}

resource "aws_s3_bucket_website_configuration" "redirect" {
  count  = var.enable_redirect ? 1 : 0
  bucket = aws_s3_bucket.redirect[0].id

  redirect_all_requests_to {
    host_name = var.redirect_target_domain
    protocol  = "https"
  }

  depends_on = [aws_s3_bucket_public_access_block.redirect_public]
}

# ==============================================================================
# OUTPUTS
# ==============================================================================

output "bucket_name" {
  description = "Nombre del bucket web"
  value       = aws_s3_bucket.web.id
}

output "bucket_arn" {
  description = "ARN del bucket web"
  value       = aws_s3_bucket.web.arn
}

output "bucket_domain_name" {
  description = "Regional domain name del bucket para CloudFront"
  value       = aws_s3_bucket.web.bucket_regional_domain_name
}

output "bucket_url" {
  description = "URL S3 del bucket"
  value       = "https://${aws_s3_bucket.web.bucket_regional_domain_name}"
}

output "logs_bucket_id" {
  description = "ID del bucket de logs"
  value       = var.enable_logging ? aws_s3_bucket.logs[0].id : null
}

output "logs_bucket_arn" {
  description = "ARN del bucket de logs"
  value       = var.enable_logging ? aws_s3_bucket.logs[0].arn : null
}

output "logs_bucket_domain_name" {
  description = "Domain name del bucket de logs para CloudFront"
  value       = var.enable_logging ? aws_s3_bucket.logs[0].bucket_domain_name : null
}

output "redirect_bucket_name" {
  description = "Nombre del bucket de redirect S3"
  value       = var.enable_redirect ? aws_s3_bucket.redirect[0].id : null
}

output "redirect_bucket_url" {
  description = "URL del bucket de redirect (formato HTTP de website hosting)"
  value       = var.enable_redirect ? "http://${aws_s3_bucket_website_configuration.redirect[0].website_endpoint}" : null
}
