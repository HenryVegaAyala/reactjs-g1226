# Sitio: landing

Sitio público: SPA (React Router) servida desde S3 + CloudFront. Toda ruta sin extensión sirve `/index.html` y el router resuelve en el cliente.

- Stack: `sites/landing/envs/dev`
- Bucket: `example-dev-landing`
- Dominio de ejemplo: `dev.example.com` (opcional, DNS externo)
- Secret de build: `example/dev/frontend-landing/env`
- Usuario IAM CI: `example-dev-frontend-landing-deployer`

## Configuración clave

| Variable | Valor de ejemplo | Motivo |
|----------|------------------|--------|
| `enable_marketing_csp` | `true` | Permite GTM / GA4 / Clarity en la CSP (default del stack: `false`) |
| `enable_ai_seo_files` | `true` | Behaviors para `llms.txt`, `sitemap*.xml`, `robots.txt` (default del stack: `false`) |
| `api_origin` | `https://api.example.com` | Host de API permitido en `connect-src` |
| `enable_versioning` | `true` (default) | Permite recuperar versiones anteriores |

El resto de variables y sus defaults están en `envs/dev/variables.tf`; los valores de ejemplo en `envs/dev/terraform.tfvars.example`.

## Uso

```bash
cd sites/landing/envs/dev
cp terraform.tfvars.example terraform.tfvars
terraform init
terraform apply
```

## Recursos creados

- Bucket S3 privado (acceso solo vía CloudFront OAC) con `index.html` placeholder
- Distribución CloudFront + funciones `rewrite` y `remove-server-header`
- Cache policies y 2 response headers policies propias
- Certificado ACM (si `enable_domain = true`)
- Secret `example/dev/frontend-landing/env` con placeholder (si `create_build_secret = true`, default)
- Usuario IAM deployer con políticas de S3, invalidación CloudFront y lectura del secret

## Dominio propio

1. `enable_domain = true` → `terraform apply` → crear en el DNS los CNAME de `terraform output acm_validation_records`.
2. `domain_validated = true` → `terraform apply` → crear en el DNS los registros de `terraform output dns_records`.

## Outputs

| Output | Descripción |
|--------|-------------|
| `site_url` | URL pública (dominio propio o `*.cloudfront.net`) |
| `cloudfront_url` | URL `*.cloudfront.net` |
| `s3_bucket_name` / `s3_redirect_bucket_name` | Buckets de deploy y redirect |
| `cloudfront_distribution_id` / `cloudfront_distribution_arn` | Distribución |
| `acm_certificate_arn` | Certificado validado |
| `acm_validation_records` | Paso 1 del dominio: CNAME de validación |
| `dns_records` | Paso 2 del dominio: registros hacia CloudFront |
| `build_secret_name` / `build_secret_arn` | Secret con el `.env` de build |
| `deployer_user_name` / `deployer_user_arn` | Usuario IAM de CI |
| `deployer_credentials` | Access key (sensible, solo con `create_deployer_access_key = true`) |
| `ci_settings` | `SITE_URL`, `S3_BUCKET`, `CLOUDFRONT_ID`, `BUILD_SECRET_ARN` |

```bash
terraform output site_url
terraform output ci_settings
terraform output -json deployer_credentials   # solo con create_deployer_access_key = true
```
