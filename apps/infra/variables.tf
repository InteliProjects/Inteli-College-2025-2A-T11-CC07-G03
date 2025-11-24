variable "allowed_ips" {
  type = list(string)
  default = [ "0.0.0.0/0" ] # Trocar por IPs do(s) dev(s)
}

variable "bastion_key_name" {
  type = string
  default = "inserir_bastion_key_name"
}

variable "asg_key_name" {
  type = string
  default = "inserir_project_key_name"
}

variable "k6_key_name" {
  type = string
  default = "inserir_k6_key_name"
}

# --------------------
# Database connection for Lambdas
# --------------------
variable "db_username" {
  type        = string
  description = "Database username for RDS (used by Lambdas)"
}

variable "db_password" {
  type        = string
  description = "Database password for RDS (used by Lambdas)"
  sensitive   = true
}

variable "rds_host" {
  type        = string
  description = "RDS endpoint hostname (without port)"
}

variable "rds_port" {
  type        = number
  description = "RDS port"
  default     = 5432
}

# --------------------
# IAM: use existing Lambda role (skip CreateRole)
# --------------------
variable "lambda_exec_role_arn" {
  type        = string
  description = "If set, use this existing IAM role ARN for all Lambdas instead of creating a new one"
  default     = ""
}
