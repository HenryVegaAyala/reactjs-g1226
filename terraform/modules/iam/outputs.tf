# ==============================================================================
# OUTPUTS DEL MÓDULO IAM Deployer
# ==============================================================================

output "user_name" {
  description = "Nombre del usuario IAM"
  value       = aws_iam_user.deployer.name
}

output "user_arn" {
  description = "ARN del usuario IAM"
  value       = aws_iam_user.deployer.arn
}

output "user_id" {
  description = "ID único del usuario IAM"
  value       = aws_iam_user.deployer.unique_id
}

output "s3_policy_arn" {
  description = "ARN de la política S3"
  value       = aws_iam_policy.s3_deployment.arn
}

output "s3_policy_name" {
  description = "Nombre de la política S3"
  value       = aws_iam_policy.s3_deployment.name
}

output "cloudfront_policy_arn" {
  description = "ARN de la política CloudFront"
  value       = aws_iam_policy.cloudfront_invalidation.arn
}

output "cloudfront_policy_name" {
  description = "Nombre de la política CloudFront"
  value       = aws_iam_policy.cloudfront_invalidation.name
}

output "web_bucket_name" {
  description = "Nombre del bucket web principal al que tiene acceso"
  value       = local.calculated_bucket_name
}

output "secrets_manager_policy_arn" {
  description = "ARN de la política Secrets Manager (null si secrets_manager_arns está vacío)"
  value       = length(var.secrets_manager_arns) > 0 ? aws_iam_policy.secrets_manager[0].arn : null
}

output "access_key_id" {
  description = "Access Key ID del usuario IAM (vacío si create_access_key = false)"
  value       = var.create_access_key ? aws_iam_access_key.deployer[0].id : ""
}

output "secret_access_key" {
  description = "Secret Access Key del usuario IAM (vacío si create_access_key = false). Solo visible en el primer apply — no se puede recuperar después."
  value       = var.create_access_key ? aws_iam_access_key.deployer[0].secret : ""
  sensitive   = true
}

