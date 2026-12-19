# Frontend — Infraestructura (Terraform)

Infraestructura en AWS para sitios **SPA** (React Router u otro router client-side), ambiente **dev**: **S3 + CloudFront + ACM**, un secret de build en **Secrets Manager** y un usuario **IAM** de mínimo privilegio para el pipeline de CI/CD. El DNS se gestiona fuera de AWS (no se usa Route53).

## Estructura

```
.
├── modules/
│   ├── acm/            # Certificado TLS (validación DNS manual en proveedor externo)
│   ├── cloudfront/     # Distribución, OAC, bucket policy, CloudFront Functions, cache y headers policies
│   ├── iam/            # Usuario IAM deployer para CI/CD (S3 + invalidación + secret + access key opcional)
│   └── s3/             # Bucket privado del sitio (+ logs y redirect opcionales)
└── sites/
    └── landing/envs/dev/   # SPA pública
```

Cada `sites/<site>/envs/<env>` es un stack independiente con su propio estado. Los archivos `.tf` del stack están pensados para ser **idénticos** entre sitios; lo que cambia va en `terraform.tfvars`. Para agregar un sitio nuevo (ej: `admin`), copiar `sites/landing` y ajustar `site` y demás valores en el `.tfvars`.

| Archivo | Contenido |
|---------|-----------|
| `provider.tf` | Versión de Terraform/AWS, backend S3 (comentado) y tags por defecto |
| `variables.tf` | Todas las variables del stack (con validaciones) |
| `main.tf` | S3, ACM, CloudFront, secret de build y usuario deployer |
| `outputs.tf` | URL, bucket, distribución, registros DNS y valores para CI |
| `terraform.tfvars.example` | Valores de ejemplo del sitio |

## Módulos

| Módulo | Qué crea | README |
|--------|----------|--------|
| `s3` | Bucket web privado + `index.html` inicial, cifrado, versionado, lifecycle; buckets de logs y redirect opcionales | [modules/s3](modules/s3/README.md) |
| `acm` | Certificado ACM con validación DNS externa en 2 pasos | [modules/acm](modules/acm/README.md) |
| `cloudfront` | Distribución con OAC, behaviors por tipo de archivo, CSP/security headers, funciones de redirect y routing SPA | [modules/cloudfront](modules/cloudfront/README.md) |
| `iam` | Usuario deployer con políticas de S3, CloudFront y Secrets Manager | [modules/iam](modules/iam/README.md) |

## Requisitos

- Terraform `>= 1.10` y provider AWS `~> 5.82`
- Credenciales AWS (variables de entorno, `~/.aws/credentials`, AWS SSO o rol). Nunca en el código.
- Región `us-east-1` (CloudFront solo acepta certificados ACM de esa región)

## Uso

```bash
cd sites/landing/envs/dev
cp terraform.tfvars.example terraform.tfvars   # ajustar valores
terraform init
terraform plan
terraform apply
```

## Dominio propio (DNS externo)

Sin dominio, cada sitio queda en su URL `https://xxxx.cloudfront.net`. Para usar un dominio propio:

1. En `terraform.tfvars`: `enable_domain = true` y `domain_name = "dev.example.com"`. Aplicar.
2. Crear en el proveedor DNS los CNAME de `terraform output acm_validation_records`.
3. Cuando el certificado esté validado: `domain_validated = true`. Aplicar (espera el certificado y lo asocia a CloudFront).
4. Crear en el proveedor DNS los registros de `terraform output dns_records` (dominio → `xxxx.cloudfront.net`; en el apex usar ALIAS/ANAME o CNAME flattening).

Opcionales con dominio: `redirect_www = true` (www → apex), `alt_domain_name` (dominio alternativo que redirige 301 al principal) y `enable_redirect = true` (bucket S3 de redirect).

## Despliegue desde CI

```bash
terraform output ci_settings                 # SITE_URL, S3_BUCKET, CLOUDFRONT_ID, BUILD_SECRET_ARN
terraform output -json deployer_credentials  # solo con create_deployer_access_key = true
```

Cargar el `.env` de build en el secret (Terraform solo crea un placeholder y no lo sobrescribe):

```bash
aws secretsmanager put-secret-value \
  --secret-id example/dev/frontend-landing/env \
  --secret-string file://.env
```

Pasos típicos del pipeline: descargar el secret → build → `aws s3 sync dist/ s3://<bucket> --delete` → `aws cloudfront create-invalidation --distribution-id <id> --paths "/*"`.

> La invalidación es necesaria: el HTML se cachea en el edge al menos 1 hora (hasta 1 día).

## Seguridad

- `*.tfvars` (salvo `*.tfvars.example`), `*.tfstate`, `.terraform/`, `.env` y claves están en `.gitignore`: no se versionan.
- Con `create_deployer_access_key = true` la clave secreta queda en el estado. Activarlo solo con un backend remoto cifrado (ver bloque `backend "s3"` en `provider.tf`).
- AWS limita las response headers policies por cuenta (cuota `L-CF0D4FC5`, 20 por defecto; cada sitio crea 2: `security-headers` y `assets-immutable-headers`). Un sitio nuevo puede reutilizar las de otro con `reuse_headers_policies_from_site = "<site>"` (aplicar primero el sitio que las crea). Antes de crear un sitio nuevo, revisar el espacio libre:

  ```bash
  aws service-quotas get-service-quota --service-code cloudfront --quota-code L-CF0D4FC5 --query Quota.Value
  aws cloudfront list-response-headers-policies --type custom --query "length(ResponseHeadersPolicyList.Items)"
  ```

  Si no alcanza, pedir un aumento (`aws service-quotas request-service-quota-increase --service-code cloudfront --quota-code L-CF0D4FC5 --desired-value 50`) o borrar policies huérfanas (las que no usa ninguna distribución: `aws cloudfront list-distributions-by-response-headers-policy-id --response-headers-policy-id <id>`).
