resource "aws_launch_template" "ec2_project_example" {
  image_id = "ami-0360c520857e3138f"
  instance_type = "t3.large"
  key_name = var.key_name

  vpc_security_group_ids = var.security_group_ids
  user_data = base64encode(file("${path.module}/user_data.sh"))

  tag_specifications {
    resource_type = "instance"
    tags = {
      Name = "ec2_project_instance"
    }
  }

  block_device_mappings {
    device_name = "/dev/xvda"

    ebs {
      volume_size           = 100       # Tamanho em GB
      volume_type           = "gp3"    # Tipo de volume
      delete_on_termination = true     # Apagar ao terminar a instância
      encrypted             = true     # Criptografar
    }
  }
}

resource "aws_autoscaling_group" "project_asg" {
  name = "ec2_project_instance_asg"
  min_size = 1
  max_size = 4
  desired_capacity = 1
  vpc_zone_identifier = var.private_subnet_ids
  target_group_arns = var.target_group_arns
  health_check_type = "EC2"
  launch_template {
    id = aws_launch_template.ec2_project_example.id
    version = "$Latest"
  }
  
  tag {
    key = "Name"
    value = "project-instance-asg"
    propagate_at_launch = true
  }
}