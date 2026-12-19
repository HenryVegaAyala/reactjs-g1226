# ==============================================================================
# VARIABLES DEL MÓDULO IAM Deployer
# ==============================================================================

variable "project_name" {
  description = "Nombre del proyecto"
  type        = string
}

variable "environment" {
  description = "Ambiente de despliegue (dev, uat, prod)"
  type        = string

  validation {
    condition     = contains(["dev", "uat", "prod"], var.environment)
    error_message = "El ambiente debe ser dev, uat o prod."
  }
}

variable "user_name" {
  description = "Nombre del usuario IAM para despliegues"
  type        = string
}

variable "web_bucket_name" {
  description = "Nombre del bucket web para este ambiente"
  type        = string
  default     = ""
}

variable "enable_acl_permissions" {
  description = "Habilitar permisos de ACL en objetos S3 (útil para buckets legacy)"
  type        = bool
  default     = false
}

variable "additional_buckets" {
  description = "Lista de buckets adicionales para acceso (opcional)"
  type        = list(string)
  default     = []
}

variable "cloudfront_distribution_arns" {
  description = "Lista de ARNs de distribuciones CloudFront. Si está vacía, se permite acceso a todas las distribuciones."
  type        = list(string)
  default     = []
}

variable "site" {
  description = "Nombre del sitio usado en los nombres de las políticas IAM (landing, admin, intranet). Permite crear múltiples deployers por ambiente sin conflictos de nombres."
  type        = string
}

variable "secrets_manager_arns" {
  description = "ARNs de secretos de Secrets Manager a los que el usuario tendrá acceso de lectura. Vacío = sin política de Secrets Manager."
  type        = list(string)
  default     = []
}

variable "create_access_key" {
  description = "Crear Access Key para el usuario IAM. La clave secreta se almacena en el estado de Terraform — usar solo cuando el estado esté cifrado (S3 backend con SSE)."
  type        = bool
  default     = false
}

