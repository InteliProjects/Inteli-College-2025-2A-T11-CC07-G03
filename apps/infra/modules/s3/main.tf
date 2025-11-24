terraform {
  required_providers {
    random = {
      source  = "hashicorp/random"
      version = "~> 3.0"
    }
  }
}

resource "random_id" "suffix" {
  byte_length = 4
}

# configuracao bucket S3 para logs (nome globalmente único e lowercase)
resource "aws_s3_bucket" "vpc_logs" {
  bucket = lower("vpc-logs-${var.bucket_namespace}-${random_id.suffix.hex}")
  tags   = { Name = "vpc-logs" }
}

# configuracao bucket S3 para frontend (nome globalmente único e lowercase)
resource "aws_s3_bucket" "frontend_s3" {
  bucket = lower("frontend-${var.bucket_namespace}-${random_id.suffix.hex}")
  tags   = { Name = "frontend-s3" }
}
