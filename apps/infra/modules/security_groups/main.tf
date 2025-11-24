# ------------------------------
# Security Group do Bastion Host
# ------------------------------
resource "aws_security_group" "bastion_sg" {
  name   = "bastion_sg"
  vpc_id = var.vpc_id

  # Acesso via SSH pelo IP do dev
  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = var.allowed_ips
  }

  # Saida liberada para qualquer IP
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = { Name = "bastion_sg" }
}

# ------------------------------
# Security Group do K6
# ------------------------------
resource "aws_security_group" "k6_sg" {
  name   = "k6_sg"
  vpc_id = var.vpc_id

  # Acesso via SSH pelo IP do dev
  ingress {
    from_port = 22
    to_port = 22
    protocol = "tcp"
    security_groups = [aws_security_group.bastion_sg.id]
  }

  # Saida liberada para qualquer IP
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = { Name = "k6_sg" }
}

# ------------------------------
# Security Group do ALB
# ------------------------------
resource "aws_security_group" "alb_sg" {
  name = "alb_sg"
  vpc_id = var.vpc_id

  # Entrada via HTTP para qualquer IP
  ingress {
    from_port = 80
    to_port = 80
    protocol = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Entrada via HTTPS para qualquer IP
  ingress {
    from_port = 443
    to_port = 443
    protocol = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Saida liberada para qualquer IP
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = { Name = "alb_sg"}
}

# ------------------------------
# Security Group do Frontend
# ------------------------------
resource "aws_security_group" "frontend_sg" {
  name = "frontend_sg"
  vpc_id = var.vpc_id

  # Acesso via SSh pelo Bastion Host
  ingress {
    from_port = 22
    to_port = 22
    protocol = "tcp"
    security_groups = [aws_security_group.bastion_sg.id]
  }

  # Ingresso via HTTP pelo frontend
  ingress {
    from_port = 80
    to_port = 80
    protocol = "tcp"
    security_groups = [aws_security_group.alb_sg.id]
  }

  # Ingresso via HTTPS pelo frontend
  ingress {
    from_port = 443
    to_port = 443
    protocol = "tcp"
    security_groups = [aws_security_group.alb_sg.id]
  }

  # Saida liberada para qualquer IP
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = { Name = "frontend_sg"}
}

# ------------------------------
# Security Group do Backend
# ------------------------------
resource "aws_security_group" "backend_sg" {
  name   = "backend_sg"
  vpc_id = var.vpc_id

  # ingresso via SSH pelo Bastion Host
  ingress {
    from_port       = 22
    to_port         = 22
    protocol        = "tcp"
    security_groups = [aws_security_group.bastion_sg.id]
  }

  # ingresso via portas pelo Frontend 
  ingress {
    from_port       = 3000
    to_port         = 3010
    protocol        = "tcp"
    security_groups = [aws_security_group.frontend_sg.id]
  }

  # Saida liberada para qualquer IP
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = { Name = "backend_sg" }
}

# ------------------------------
# Security Group do Banco de Dados
# ------------------------------
resource "aws_security_group" "rds_sg" {
  name = "rds_sg"
  vpc_id = var.vpc_id

  ingress {
    from_port = 5432
    to_port = 5432
    protocol = "tcp"
    security_groups = [aws_security_group.backend_sg.id]
  }

  # Saida liberada para qualquer IP
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = { Name = "rds_sg"}
}