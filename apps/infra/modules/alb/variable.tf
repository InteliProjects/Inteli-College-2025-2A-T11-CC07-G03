# variavel externa do IP da VPC
variable "vpc_id" {
  type = string
  description = "identificador da rede virtual privada do ALB"
}

# variavel externa dos IDs das subredes publicas do ALB
variable "public_subnet_ids" {
  type = list(string)
  description = "identificadores das subredes publicas do ALB"
}

# variavel externa do ID do grupo de seguranca do ALB
variable "alb_sg_id" {
  type = string
  description = "identificador do Security Group do ALB"
}

