# Instancia EC2 do K6
resource "aws_instance" "k6-instance" {
  ami = "ami-0360c520857e3138f"
  instance_type = "t2.medium"
  key_name = var.key_name
  vpc_security_group_ids = [var.k6_sg_id]
  subnet_id = var.private_subnet_id

  tags = { Name = "k6-instance"}
}