# variavel externa de IPs permitidos para acesso do Bastion Host
variable "allowed_ips" {
  type = list(string)
  description = "IPs dos desenvolvedores para acesso do Bastion Host via SSH"
}

# variavel externa ID da VPC
variable "vpc_id" {
  type = string
}