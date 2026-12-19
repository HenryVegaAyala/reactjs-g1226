# Módulo: acm

Certificado SSL/TLS en AWS Certificate Manager con validación DNS en un **proveedor DNS externo** (no usa Route53). Debe crearse en `us-east-1` (requisito de CloudFront).

## Uso

```terraform
module "acm" {
  source = "../../../../modules/acm"

  project_name              = "example"
  environment               = "dev"
  domain_name               = "dev.example.com"
  subject_alternative_names = ["www.dev.example.com"]
  wait_for_validation       = false # true después de crear los CNAME
}
```

## Recursos creados

- `aws_acm_certificate` — certificado con validación `DNS`, SANs opcionales y `create_before_destroy`
- `aws_acm_certificate_validation` — (solo con `wait_for_validation = true`) espera a que ACM valide el certificado (timeout por defecto: 75 min)

## Flujo en 2 pasos

1. `wait_for_validation = false`: se crea el certificado (`PENDING_VALIDATION`). Crear en el DNS externo los CNAME del output `validation_records`.
2. `wait_for_validation = true`: Terraform espera a que el certificado quede `ISSUED` y expone `certificate_arn`.

`certificate_arn` sale del recurso de validación, así CloudFront nunca recibe un certificado sin validar.

## Variables

| Variable | Tipo | Default | Descripción |
|----------|------|---------|-------------|
| `project_name` | string | requerido | Nombre del proyecto (tags y nombre) |
| `environment` | string | requerido | Ambiente (`dev`, `uat`, `prod`) |
| `domain_name` | string | requerido | Dominio primario (ej: `dev.example.com`) |
| `subject_alternative_names` | list(string) | `[]` | SANs adicionales (ej: `["www.example.com"]`) |
| `wait_for_validation` | bool | `false` | Esperar la validación (paso 2) |

## Outputs

| Output | Descripción |
|--------|-------------|
| `certificate_arn` | ARN del certificado validado (`null` en el paso 1) |
| `certificate_domain` | Dominio del certificado |
| `certificate_status` | Estado en ACM (`PENDING_VALIDATION`, `ISSUED`, ...) |
| `validation_records` | Lista de CNAME (`domain`, `name`, `type`, `value`) a crear en el DNS |
