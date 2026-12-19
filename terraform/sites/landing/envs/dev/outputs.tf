# ==============================================================================
# OUTPUTS
# ==============================================================================

output "site_url" {
  description = "URL pública del sitio (dominio propio o *.cloudfront.net)"
  value       = local.site_url
}

output "s3_bucket_name" {
  description = "Bucket donde se despliega el build"
  value       = module.s3.bucket_name
}

output "s3_redirect_bucket_name" {
  description = "Bucket de redirect 301 (null si enable_redirect = false)"
  value       = var.enable_redirect && local.domain_active ? module.s3.redirect_bucket_name : null
}

output "cloudfront_distribution_id" {
  description = "ID de la distribución (para invalidaciones)"
  value       = module.cloudfront.distribution_id
}

output "cloudfront_distribution_arn" {
  description = "ARN de la distribución"
  value       = module.cloudfront.distribution_arn
}

output "cloudfront_url" {
  description = "URL *.cloudfront.net de la distribución"
  value       = module.cloudfront.cloudfront_url
}

output "acm_certificate_arn" {
  description = "ARN del certificado ACM validado (null sin dominio o antes de validar)"
  value       = local.domain_active ? module.acm[0].certificate_arn : null
}

output "acm_validation_records" {
  description = "Paso 1: CNAME a crear en el proveedor DNS para validar el certificado"
  value       = var.enable_domain ? module.acm[0].validation_records : []
}

output "dns_records" {
  description = "Paso 2: registros a crear en el proveedor DNS hacia CloudFront (en el apex usar ALIAS/ANAME o CNAME flattening)"
  value = local.domain_active ? [
    for d in compact([var.domain_name, local.www_domain, local.alt_domain, local.alt_www_domain]) : {
      name  = d
      type  = "CNAME"
      value = module.cloudfront.distribution_domain
    }
  ] : []
}

output "build_secret_name" {
  description = "Nombre del secret con el .env de build (null si create_build_secret = false)"
  value       = var.create_build_secret ? aws_secretsmanager_secret.build_env[0].name : null
}

output "build_secret_arn" {
  description = "ARN del secret con el .env de build"
  value       = var.create_build_secret ? aws_secretsmanager_secret.build_env[0].arn : null
}

output "deployer_user_name" {
  description = "Usuario IAM del pipeline de CI"
  value       = module.deployer.user_name
}

output "deployer_user_arn" {
  description = "ARN del usuario IAM del pipeline de CI"
  value       = module.deployer.user_arn
}

# Solo con create_deployer_access_key = true. Para leerlas:
#   terraform output -json deployer_credentials
output "deployer_credentials" {
  description = "AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY para el pipeline de CI"
  value = {
    access_key_id     = module.deployer.access_key_id
    secret_access_key = module.deployer.secret_access_key
  }
  sensitive = true
}

# Valores (no sensibles) para configurar el pipeline de CI.
output "ci_settings" {
  description = "Valores a copiar en los secrets/variables del pipeline de CI"
  value = {
    SITE_URL         = local.site_url
    S3_BUCKET        = module.s3.bucket_name
    CLOUDFRONT_ID    = module.cloudfront.distribution_id
    BUILD_SECRET_ARN = var.create_build_secret ? aws_secretsmanager_secret.build_env[0].arn : ""
  }
}
