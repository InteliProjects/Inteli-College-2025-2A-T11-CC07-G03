variable "name" {
  type        = string
  description = "Nome da API"
  default     = "api-gateway"
}

variable "description" {
  type        = string
  description = "Descrição da API"
  default     = "API Gateway for tickets application"
}

variable "stage_name" {
  type        = string
  description = "Nome do stage do API Gateway"
  default     = "dev"
}

variable "routes" {
  description = "Mapa de rotas -> Lambda"
  type = map(object({
    path        = string   # ex: "check_user_state"
    method      = string   # ex: "GET"
    lambda_arn  = string   # arn completo da Lambda
  }))
}
