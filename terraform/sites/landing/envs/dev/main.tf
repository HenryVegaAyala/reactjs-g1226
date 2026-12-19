# ==============================================================================
# SITIO SPA: S3 + CloudFront + ACM + secret de build + deployer
# ==============================================================================
# Este archivo es idéntico en todos los sitios y ambientes. Toda la
# configuración llega por variables (ver variables.tf y terraform.tfvars).
# El DNS se gestiona fuera de AWS: ver outputs acm_validation_records y
# dns_records.

# ==============================================================================
# LOCALS
# ==============================================================================

locals {
  # Ej: example-dev-admin
  name_prefix = "${var.project_name}-${var.environment}-${var.site}"
  bucket_name = local.name_prefix

  www_domain     = var.enable_domain && var.redirect_www ? "www.${var.domain_name}" : ""
  alt_enabled    = var.enable_domain && var.alt_domain_name != ""
  alt_domain     = local.alt_enabled ? var.alt_domain_name : ""
  alt_www_domain = local.alt_enabled ? "www.${var.alt_domain_name}" : ""

  # CloudFront solo usa el dominio cuando el certificado ya está validado.
  domain_active = var.enable_domain && var.domain_validated
  full_domain   = local.domain_active ? var.domain_name : ""

  site_url = local.domain_active ? "https://${var.domain_name}" : module.cloudfront.cloudfront_url
}

# ==============================================================================
# S3
# ==============================================================================

module "s3" {
  source = "../../../../modules/s3"

  project_name                       = var.project_name
  environment                        = var.environment
  site                               = var.site
  bucket_name                        = local.bucket_name
  enable_versioning                  = var.enable_versioning
  enable_lifecycle_rules             = var.enable_lifecycle_rules
  noncurrent_version_transition_days = var.noncurrent_version_transition_days
  noncurrent_version_expiration_days = var.noncurrent_version_expiration_days
  enable_logging                     = var.enable_logging
  enable_redirect                    = var.enable_redirect && local.domain_active
  redirect_target_domain             = local.full_domain

  # La limpieza de assets huérfanos la hace el pipeline (aws s3 sync --delete):
  # borrar por antigüedad rompe el sitio si pasan días sin desplegar.
  enable_orphan_expiration = false
}

# ==============================================================================
# ACM (validación DNS manual en el proveedor externo)
# ==============================================================================

module "acm" {
  count  = var.enable_domain ? 1 : 0
  source = "../../../../modules/acm"

  project_name              = var.project_name
  environment               = var.environment
  domain_name               = var.domain_name
  subject_alternative_names = compact([local.www_domain, local.alt_domain, local.alt_www_domain])
  wait_for_validation       = var.domain_validated
}

# ==============================================================================
# CLOUDFRONT
# ==============================================================================

module "cloudfront" {
  source = "../../../../modules/cloudfront"

  project_name       = var.project_name
  environment        = var.environment
  site               = var.site
  enable_domain      = local.domain_active
  domain_name        = local.full_domain
  certificate_arn    = local.domain_active ? module.acm[0].certificate_arn : ""
  bucket_domain_name = module.s3.bucket_domain_name
  bucket_name        = local.bucket_name
  bucket_arn         = module.s3.bucket_arn
  enable_logging     = var.enable_logging
  logging_bucket     = var.enable_logging ? module.s3.logs_bucket_domain_name : ""
  redirect_www       = local.domain_active && var.redirect_www
  www_domain_name    = local.domain_active ? local.www_domain : ""

  alt_domain_host     = local.domain_active ? local.alt_domain : ""
  alt_www_domain_host = local.domain_active ? local.alt_www_domain : ""
  canonical_host      = local.domain_active && local.alt_enabled ? var.domain_name : ""

  geo_restriction_type      = var.geo_restriction_type
  geo_restriction_locations = var.geo_restriction_locations
  enable_origin_shield      = var.enable_origin_shield

  enable_marketing_csp = var.enable_marketing_csp
  api_origin           = var.api_origin
  extra_connect_src    = var.extra_connect_src
  preload_fonts        = var.preload_fonts
  enable_ai_seo_files  = var.enable_ai_seo_files

  create_response_headers_policies      = var.reuse_headers_policies_from_site == ""
  response_headers_policies_name_prefix = var.reuse_headers_policies_from_site == "" ? "" : "${var.project_name}-${var.environment}-${var.reuse_headers_policies_from_site}-web"

  depends_on = [module.s3, module.acm]
}

# ==============================================================================
# SECRET DE BUILD: {project}/{env}/frontend-{site}/env
# ==============================================================================
# Contenido del .env de build (variables VITE_* u otras). No lo lee ningún
# runtime: el pipeline de CI lo descarga con el usuario deployer antes de
# compilar. Terraform crea un placeholder y nunca sobrescribe el valor real:
#
#   aws secretsmanager put-secret-value --secret-id <build_secret_name> --secret-string file://.env

resource "aws_secretsmanager_secret" "build_env" {
  count = var.create_build_secret ? 1 : 0

  name                    = "${var.project_name}/${var.environment}/frontend-${var.site}/env"
  description             = "Variables de build (.env) de ${local.name_prefix}, leídas por el pipeline de CI"
  recovery_window_in_days = var.environment == "prod" ? 30 : 7

  tags = {
    Name = "${local.name_prefix}-env"
  }
}

resource "aws_secretsmanager_secret_version" "build_env" {
  count = var.create_build_secret ? 1 : 0

  secret_id     = aws_secretsmanager_secret.build_env[0].id
  secret_string = "REPLACE_WITH_CONTENT_OF_.env"

  lifecycle {
    ignore_changes = [secret_string]
  }
}

# ==============================================================================
# IAM: usuario deployer del pipeline de CI
# ==============================================================================
# Mínimo privilegio: deploy al bucket (y al de redirect), invalidar esta
# distribución y leer el secret de build.

module "deployer" {
  source = "../../../../modules/iam"

  project_name = var.project_name
  environment  = var.environment
  site         = var.site
  user_name    = "${var.project_name}-${var.environment}-frontend-${var.site}-deployer"

  web_bucket_name              = local.bucket_name
  additional_buckets           = var.enable_redirect && local.domain_active ? [module.s3.redirect_bucket_name] : []
  cloudfront_distribution_arns = [module.cloudfront.distribution_arn]
  secrets_manager_arns         = aws_secretsmanager_secret.build_env[*].arn
  create_access_key            = var.create_deployer_access_key
}
