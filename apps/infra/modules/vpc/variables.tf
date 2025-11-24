# variavel interna de CIDR da VPC
variable "vpc_cidr" {
  type = string
  default = "10.0.0.0/16"
}

# variavel interna da CIDR da subnet publica
variable "public_subnet_cidrs" {
  type = list(string)
  default = [ "10.0.1.0/24", "10.0.2.0/24" ]
}

# variavel interna da CIDR da subnet privada
variable "private_subnet_cidrs" {
  type = list(string)
  default = [ "10.0.10.0/24", "10.0.11.0/24" ]
}

# variavel interna zonas de disponibilidade
variable "availability_zone" {
  type = list(string)
  default = [ "us-east-1a", "us-east-1b" ]
}

# variavel externa de S3 para registro dos logs
variable "vpc_logs_bucket_arn" {
  type = string
}