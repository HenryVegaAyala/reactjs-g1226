# Módulo: s3

Bucket S3 privado para sitios frontend. Acceso exclusivo vía CloudFront OAC (el OAC y la bucket policy viven en el módulo `cloudfront`).

## Uso

```terraform
module "s3" {
  source = "../../../../modules/s3"

  project_name = "example"
  environment  = "dev"
  site         = "landing"
  bucket_name  = "example-dev-landing"
}
```

## Recursos creados

**Bucket web**
- `aws_s3_bucket` — bucket principal (`force_destroy` solo en `dev`)
- `aws_s3_bucket_public_access_block` — bloqueo total de acceso público
- `aws_s3_bucket_server_side_encryption_configuration` — SSE-S3 (AES-256)
- `aws_s3_bucket_versioning` — solo con `enable_versioning = true`
- `aws_s3_object` — `index.html` placeholder inicial (lo reemplaza el primer deploy)
- `aws_s3_bucket_lifecycle_configuration` — con `enable_lifecycle_rules = true`:
  - versiones no actuales → STANDARD_IA → GLACIER (+60 días) → expiración (solo con versionado)
  - aborta multipart uploads incompletos a los 7 días
  - expira `assets/` y `fonts/` por antigüedad (solo con `enable_orphan_expiration = true`)

**Bucket de logs** (`enable_logging = true`)
- Bucket `{project}-{env}-{site}-logs` (o `logs_bucket_name`), cifrado, privado, ACL `log-delivery-write`, logs expiran a los 90 días
- `aws_s3_bucket_logging` del bucket web con prefijo `web/`

**Bucket de redirect** (`enable_redirect = true`)
- Bucket `{bucket_name}-redirect` con website hosting que redirige todo (301) a `https://{redirect_target_domain}`. Es público solo para servir el redirect; no contiene contenido.

## Variables

| Variable | Tipo | Default | Descripción |
|----------|------|---------|-------------|
| `project_name` | string | requerido | Nombre del proyecto |
| `environment` | string | requerido | Ambiente. En `dev` los buckets usan `force_destroy` |
| `site` | string | requerido | Sitio (`landing`, `admin`, ...) |
| `bucket_name` | string | requerido | Nombre del bucket web (`{project}-{env}-{site}`) |
| `enable_versioning` | bool | `true` | Versionado. `false` = deletes inmediatos e irreversibles |
| `enable_lifecycle_rules` | bool | `true` | Crear las reglas de lifecycle |
| `noncurrent_version_transition_days` | number | `30` | Días hasta STANDARD_IA (a +60 días pasa a GLACIER) |
| `noncurrent_version_expiration_days` | number | `120` | Debe ser `> transition_days + 60` (validado por precondition) |
| `enable_orphan_expiration` | bool | `false` | Borrar `assets/` y `fonts/` por antigüedad. Peligroso si no hay deploys frecuentes |
| `orphan_assets_expiration_days` | number | `7` | Gracia para assets huérfanos |
| `enable_logging` | bool | `false` | Logging de acceso S3 |
| `logs_bucket_name` | string | `""` | Override del nombre del bucket de logs |
| `enable_redirect` | bool | `false` | Crear bucket de redirect 301 |
| `redirect_target_domain` | string | `""` | Dominio destino del redirect (ej: `dev.example.com`) |

## Invariante de lifecycle

Con versionado activo, un `lifecycle { precondition }` exige:

```
noncurrent_version_expiration_days > noncurrent_version_transition_days + 60
```

Así las versiones no actuales pasan por STANDARD_IA y GLACIER antes de expirar. Ejemplo en prod: `1825` (5 años de retención).

## Riesgo de `enable_orphan_expiration`

La regla borra por **edad** (`LastModified`), no por si el build actual referencia el archivo. Si pasan más de `orphan_assets_expiration_days` sin un deploy, se borran assets en uso y el sitio se rompe. Por eso el stack lo deja en `false` y la limpieza la hace el pipeline con `aws s3 sync --delete`.

## Outputs

| Output | Descripción |
|--------|-------------|
| `bucket_name` | Nombre del bucket principal |
| `bucket_arn` | ARN (para políticas IAM y bucket policy) |
| `bucket_domain_name` | Regional domain name (origin de CloudFront) |
| `bucket_url` | URL HTTPS del bucket |
| `logs_bucket_id` | ID del bucket de logs (`null` sin logging) |
| `logs_bucket_arn` | ARN del bucket de logs |
| `logs_bucket_domain_name` | Domain name del bucket de logs (para CloudFront logging) |
| `redirect_bucket_name` | Nombre del bucket de redirect (`null` sin redirect) |
| `redirect_bucket_url` | URL HTTP del website endpoint de redirect |
