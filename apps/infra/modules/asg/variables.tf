# variavel externa do nome da chave
variable "key_name" {
  type = string
}

# variavel externa com IDs dos grupos de seguranca
variable "security_group_ids" {
  type = list(string)
}

# variavel externa com ARN dos grupos alvo
variable "target_group_arns" {
  type = list(string)
}

# variavel externa com IDs das subredes privadas
variable "private_subnet_ids" {
  type = list(string)
}