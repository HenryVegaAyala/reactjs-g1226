# Módulo: iam (deployer)

Crea un usuario IAM de mínimo privilegio para desplegar un sitio frontend: subir a S3, invalidar CloudFront y, opcionalmente, leer el secret de build. Instanciar una vez por sitio.

## Uso

```terraform
module "deployer" {
  source = "../../../../modules/iam"

  project_name = "example"
  environment  = "dev"
  site         = "landing"
  user_name    = "example-dev-frontend-landing-deployer"

  web_bucket_name              = "example-dev-landing"
  additional_buckets           = ["example-dev-landing-redirect"]
  cloudfront_distribution_arns = ["arn:aws:cloudfront::ACCOUNT_ID:distribution/DIST_ID"]
  secrets_manager_arns         = ["arn:aws:secretsmanager:us-east-1:ACCOUNT_ID:secret:example/dev/frontend-landing/env-XXXX"]
  create_access_key            = false
}
```

## Inputs

| Variable | Tipo | Requerido | Default | Descripción |
|----------|------|-----------|---------|-------------|
| `project_name` | string | Sí | — | Nombre del proyecto |
| `environment` | string | Sí | — | Ambiente: `dev`, `uat` o `prod` (validado) |
| `site` | string | Sí | — | Sitio (`landing`, `admin`, ...). Determina los nombres de las políticas |
| `user_name` | string | Sí | — | Nombre del usuario IAM |
| `web_bucket_name` | string | No | `{project}-{env}-web` | Bucket principal |
| `additional_buckets` | list(string) | No | `[]` | Buckets adicionales (ej: redirect) |
| `cloudfront_distribution_arns` | list(string) | No | `[]` | ARNs de CloudFront. Vacío = todas (`*`) |
| `secrets_manager_arns` | list(string) | No | `[]` | Secrets de lectura. Vacío = sin política de Secrets Manager |
| `create_access_key` | bool | No | `false` | Crear access key. La clave secreta queda en el estado: usar solo con backend cifrado |
| `enable_acl_permissions` | bool | No | `false` | Permisos ACL legacy (`s3:GetObjectAcl`, `s3:PutObjectAcl`) |

## Outputs

| Output | Descripción |
|--------|-------------|
| `user_name` | Nombre del usuario IAM |
| `user_arn` | ARN del usuario IAM |
| `user_id` | ID único del usuario |
| `s3_policy_arn` / `s3_policy_name` | Política S3 |
| `cloudfront_policy_arn` / `cloudfront_policy_name` | Política CloudFront |
| `secrets_manager_policy_arn` | Política Secrets Manager (`null` si no hay secrets) |
| `web_bucket_name` | Nombre del bucket principal |
| `access_key_id` | Access key ID (`""` si `create_access_key = false`) |
| `secret_access_key` | Secret access key (sensible; `""` si no se crea) |

## Recursos creados

- `aws_iam_user` (path `/deployers/`)
- `aws_iam_policy` S3 — `{project}-{env}-{site}-s3-deploy`
- `aws_iam_policy` CloudFront — `{project}-{env}-{site}-cf-invalidate`
- `aws_iam_policy` Secrets Manager — `{project}-{env}-{site}-secrets-read` (solo con `secrets_manager_arns`)
- `aws_iam_user_policy_attachment` por cada política
- `aws_iam_access_key` (solo con `create_access_key = true`)

## Permisos S3

| Acción | Alcance |
|--------|---------|
| `s3:ListAllMyBuckets` | `*` (requerido por AWS — API de cuenta) |
| `s3:GetBucketLocation`, `s3:ListBucket`, `s3:GetBucketVersioning`, `s3:GetBucketWebsite`, `s3:GetBucketPolicy`, `s3:GetBucketPolicyStatus` | Buckets configurados |
| `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject`, `s3:GetObjectVersion`, `s3:DeleteObjectVersion` | Objetos en buckets configurados |

## Permisos CloudFront

| Acción | Alcance |
|--------|---------|
| `cloudfront:ListDistributions` | `*` (requerido por AWS — API de cuenta) |
| `cloudfront:GetDistribution`, `cloudfront:GetDistributionConfig` | ARNs especificados (o `*`) |
| `cloudfront:CreateInvalidation`, `cloudfront:GetInvalidation`, `cloudfront:ListInvalidations` | ARNs especificados (o `*`) |

## Permisos Secrets Manager

| Acción | Alcance |
|--------|---------|
| `secretsmanager:GetSecretValue`, `secretsmanager:DescribeSecret` | ARNs de `secrets_manager_arns` |
