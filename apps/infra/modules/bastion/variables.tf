# variavel externa de id do grupo de seguranca do Bastion
variable "bastion_sg_id" {
  type = string
  description = "Security Group do Bastion Host"
}

# variavel externa do ID da subrede publica
variable "public_subnet_id" {
  type = string
  description = "Subrede pública onde o Bastion reside"
}

# variavel externa com nome do par de chaves para SSH do Bastion
variable "key_name" {
  type = string
  description = "Nome do par de chaves para acesso do Bastion via SSH"
}