# Instancia EC2 do Bastion Host
resource "aws_instance" "bastion_host" {
  ami = "ami-0360c520857e3138f"
  instance_type = "t2.micro"
  key_name = var.key_name
  vpc_security_group_ids = [var.bastion_sg_id]
  subnet_id = var.public_subnet_id
  associate_public_ip_address = true

  tags = { Name = "bastion_host"}
}