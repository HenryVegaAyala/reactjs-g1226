# ==============================================================================
# MÓDULO: IAM Deployer - Usuario para Despliegues de Frontend
# ==============================================================================
# Este módulo crea un usuario IAM con permisos para desplegar frontend a S3
# y invalidar caché de CloudFront
# ==============================================================================


# ==============================================================================
# LOCALS
# ==============================================================================

locals {
  # Nombre del bucket web calculado si no se proporciona
  calculated_bucket_name = var.web_bucket_name != "" ? var.web_bucket_name : "${var.project_name}-${var.environment}-web"

  # ARN del bucket principal
  web_bucket_arn = "arn:aws:s3:::${local.calculated_bucket_name}"

  # ARNs de buckets adicionales
  additional_bucket_arns = [for bucket in var.additional_buckets : "arn:aws:s3:::${bucket}"]

  # Todos los ARNs de buckets
  all_bucket_arns = concat([local.web_bucket_arn], local.additional_bucket_arns)

  # ARNs de objetos
  all_bucket_object_arns = [for arn in local.all_bucket_arns : "${arn}/*"]

  # ARN(s) de CloudFront: usa la lista proporcionada o comodín "*"
  cloudfront_resource = length(var.cloudfront_distribution_arns) > 0 ? var.cloudfront_distribution_arns : ["*"]

  # Tags por defecto
  default_tags = {
    Environment = var.environment
    ManagedBy   = "Terraform"
    Project     = var.project_name
    Module      = "iam-deployer"
  }
}

# ==============================================================================
# USUARIO IAM PARA DESPLIEGUES
# ==============================================================================

resource "aws_iam_user" "deployer" {
  name = var.user_name
  path = "/deployers/"

  tags = merge(local.default_tags, {
    Name        = var.user_name
    Purpose     = "Frontend deployment"
    Environment = var.environment
  })
}

# ==============================================================================
# POLÍTICA S3 - Despliegue de Frontend
# ==============================================================================

resource "aws_iam_policy" "s3_deployment" {
  name        = "${var.project_name}-${var.environment}-${var.site}-s3-deploy"
  path        = "/deployers/"
  description = "Permisos S3 para despliegue de frontend (${var.site}) - ${var.environment}"

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = concat([
      {
        # ListAllMyBuckets requiere Resource="*" por diseño de AWS (API
        # a nivel de cuenta, no admite ARN específico).
        Sid      = "ListAllBuckets"
        Effect   = "Allow"
        Action   = ["s3:ListAllMyBuckets"]
        Resource = "*"
      },
      {
        Sid    = "ManageWebBuckets"
        Effect = "Allow"
        Action = [
          "s3:GetBucketLocation",
          "s3:ListBucket",
          "s3:GetBucketVersioning",
          "s3:GetBucketWebsite",
          "s3:GetBucketPolicy",
          "s3:GetBucketPolicyStatus"
        ]
        Resource = local.all_bucket_arns
      },
      {
        Sid    = "ManageWebBucketObjects"
        Effect = "Allow"
        Action = concat([
          "s3:PutObject",
          "s3:GetObject",
          "s3:DeleteObject",
          "s3:GetObjectVersion",
          "s3:DeleteObjectVersion"
        ], var.enable_acl_permissions ? ["s3:GetObjectAcl", "s3:PutObjectAcl"] : [])
        Resource = local.all_bucket_object_arns
      }
    ])
  })

  tags = merge(local.default_tags, {
    Name = "${var.project_name}-${var.environment}-${var.site}-s3-deploy"
  })
}

# ==============================================================================
# POLÍTICA CLOUDFRONT - Invalidaciones de Caché
# ==============================================================================

resource "aws_iam_policy" "cloudfront_invalidation" {
  name        = "${var.project_name}-${var.environment}-${var.site}-cf-invalidate"
  path        = "/deployers/"
  description = "Permisos CloudFront para invalidaciones de caché (${var.site}) - ${var.environment}"

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        # ListDistributions requiere Resource="*" por diseño de AWS (API
        # a nivel de cuenta, no admite ARN específico).
        Sid      = "ListDistributions"
        Effect   = "Allow"
        Action   = ["cloudfront:ListDistributions"]
        Resource = "*"
      },
      {
        Sid    = "ReadDistributionConfig"
        Effect = "Allow"
        Action = [
          "cloudfront:GetDistribution",
          "cloudfront:GetDistributionConfig"
        ]
        Resource = local.cloudfront_resource
      },
      {
        Sid    = "InvalidateCache"
        Effect = "Allow"
        Action = [
          "cloudfront:CreateInvalidation",
          "cloudfront:GetInvalidation",
          "cloudfront:ListInvalidations"
        ]
        Resource = local.cloudfront_resource
      }
    ]
  })

  tags = merge(local.default_tags, {
    Name = "${var.project_name}-${var.environment}-${var.site}-cf-invalidate"
  })
}

# ==============================================================================
# ADJUNTAR POLÍTICAS AL USUARIO
# ==============================================================================

resource "aws_iam_user_policy_attachment" "s3_deployment" {
  user       = aws_iam_user.deployer.name
  policy_arn = aws_iam_policy.s3_deployment.arn
}

resource "aws_iam_user_policy_attachment" "cloudfront_invalidation" {
  user       = aws_iam_user.deployer.name
  policy_arn = aws_iam_policy.cloudfront_invalidation.arn
}

# ==============================================================================
# POLÍTICA SECRETS MANAGER - Lectura de secretos (OPCIONAL)
# ==============================================================================

resource "aws_iam_policy" "secrets_manager" {
  count       = length(var.secrets_manager_arns) > 0 ? 1 : 0
  name        = "${var.project_name}-${var.environment}-${var.site}-secrets-read"
  path        = "/deployers/"
  description = "Permisos de lectura en Secrets Manager para despliegue (${var.site}) - ${var.environment}"

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "ReadSecrets"
        Effect = "Allow"
        Action = [
          "secretsmanager:GetSecretValue",
          "secretsmanager:DescribeSecret",
        ]
        Resource = var.secrets_manager_arns
      }
    ]
  })

  tags = merge(local.default_tags, {
    Name = "${var.project_name}-${var.environment}-${var.site}-secrets-read"
  })
}

resource "aws_iam_user_policy_attachment" "secrets_manager" {
  count      = length(var.secrets_manager_arns) > 0 ? 1 : 0
  user       = aws_iam_user.deployer.name
  policy_arn = aws_iam_policy.secrets_manager[0].arn
}

# ==============================================================================
# ACCESS KEY (OPCIONAL)
# ==============================================================================

resource "aws_iam_access_key" "deployer" {
  count = var.create_access_key ? 1 : 0
  user  = aws_iam_user.deployer.name
}

