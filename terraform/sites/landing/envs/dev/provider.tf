terraform {
  required_version = ">= 1.10"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.82"
    }
  }

  # Backend remoto recomendado (estado cifrado y con lock). Descomentar y
  # ajustar antes del primer apply; la "key" debe ser única por sitio/ambiente.
  # backend "s3" {
  #   bucket       = "example-terraform-state"
  #   key          = "frontend/<site>/<env>/terraform.tfstate"
  #   region       = "us-east-1"
  #   encrypt      = true
  #   use_lockfile = true
  # }
}

# Credenciales: variables de entorno, ~/.aws/credentials, AWS SSO o un rol.
# Nunca en el código.
provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = var.project_name
      Environment = var.environment
      Site        = var.site
      ManagedBy   = "Terraform"
    }
  }
}
