# ==============================================================================
# MÓDULO ACM - Certificado SSL/TLS con validación DNS en un proveedor externo
# ==============================================================================
# No usa Route53: los registros CNAME de validación se crean a mano en el
# proveedor DNS del dominio (ver output validation_records). Flujo en 2 pasos:
#   1. wait_for_validation = false → se crea el certificado (PENDING_VALIDATION).
#      Crear los CNAME del output validation_records en el DNS externo.
#   2. wait_for_validation = true  → Terraform espera a que ACM lo valide y
#      expone certificate_arn para CloudFront.
# El provider debe estar en us-east-1 (requisito de CloudFront).

variable "project_name" {
  type        = string
  description = "Nombre del proyecto"
}

variable "environment" {
  type        = string
  description = "Ambiente de despliegue (dev, uat, prod)"
}

variable "domain_name" {
  type        = string
  description = "Dominio principal del certificado (ej: dev.admin.example.com)"
}

variable "subject_alternative_names" {
  type        = list(string)
  default     = []
  description = "Dominios alternativos (SANs) del certificado (ej: [\"www.example.com\"])"
}

variable "wait_for_validation" {
  type        = bool
  default     = false
  description = "Esperar a que el certificado esté validado. Poner true solo después de crear los CNAME de validation_records en el DNS."
}

# ==============================================================================
# LOCALS
# ==============================================================================

locals {
  default_tags = {
    Environment = var.environment
    ManagedBy   = "Terraform"
    Project     = var.project_name
    Module      = "acm"
  }
}

# ==============================================================================
# CERTIFICADO
# ==============================================================================

resource "aws_acm_certificate" "cert" {
  domain_name               = var.domain_name
  subject_alternative_names = var.subject_alternative_names
  validation_method         = "DNS"

  lifecycle {
    create_before_destroy = true
  }

  tags = merge(local.default_tags, {
    Name   = "${var.project_name}-${var.environment}-certificate"
    Domain = var.domain_name
  })
}

# Sin validation_record_fqdns: solo espera a que ACM vea los CNAME creados
# manualmente en el DNS externo (timeout por defecto: 75 min).
resource "aws_acm_certificate_validation" "cert" {
  count           = var.wait_for_validation ? 1 : 0
  certificate_arn = aws_acm_certificate.cert.arn
}

# ==============================================================================
# OUTPUTS
# ==============================================================================

output "certificate_arn" {
  # Se toma del recurso de validación para que CloudFront nunca reciba un
  # certificado en PENDING_VALIDATION. null mientras wait_for_validation = false.
  description = "ARN del certificado validado (null hasta wait_for_validation = true)"
  value       = var.wait_for_validation ? aws_acm_certificate_validation.cert[0].certificate_arn : null
}

output "certificate_domain" {
  description = "Dominio del certificado"
  value       = aws_acm_certificate.cert.domain_name
}

output "certificate_status" {
  description = "Estado del certificado en ACM (PENDING_VALIDATION, ISSUED, ...)"
  value       = aws_acm_certificate.cert.status
}

output "validation_records" {
  description = "Registros CNAME a crear en el proveedor DNS para validar el certificado"
  value = [
    for dvo in aws_acm_certificate.cert.domain_validation_options : {
      domain = dvo.domain_name
      name   = dvo.resource_record_name
      type   = dvo.resource_record_type
      value  = dvo.resource_record_value
    }
  ]
}
