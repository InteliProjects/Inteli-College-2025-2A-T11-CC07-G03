# configuracao terraform
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
  required_version = ">= 1.3.0"
}

# regiao AWS
provider "aws" { 
  region  = "us-east-1"
}


# Modulos base da infra principal
module "s3_buckets" { source = "./modules/s3" }

module "vpc" {
  source              = "./modules/vpc"
  vpc_logs_bucket_arn = module.s3_buckets.vpc_logs_bucket_arn
}

module "security_groups" {
  source      = "./modules/security_groups"
  vpc_id      = module.vpc.vpc_id
  allowed_ips = var.allowed_ips
}


module "alb" {
  source            = "./modules/alb"
  vpc_id            = module.vpc.vpc_id
  public_subnet_ids = module.vpc.public_subnet_ids
  alb_sg_id         = module.security_groups.alb_sg_id
}

module "bastion" {
  source = "./modules/bastion"
  key_name = var.bastion_key_name
  bastion_sg_id = module.security_groups.bastion_sg_id
  public_subnet_id = module.vpc.public_subnet_ids[0]
}

module "asg" {
  source             = "./modules/asg"
  key_name           = var.asg_key_name
  security_group_ids = [module.security_groups.backend_sg_id, module.security_groups.frontend_sg_id]
  private_subnet_ids = module.vpc.private_subnet_ids
  target_group_arns = [module.alb.target_group_arn]
}

module "k6" {
  source  = "./modules/k6"
  key_name = var.k6_key_name
  k6_sg_id = module.security_groups.k6_sg_id
  private_subnet_id = module.vpc.private_subnet_ids[1]
}

# --------------------
# DynamoDB Tables
# --------------------
resource "aws_dynamodb_table" "queue_table" {
  name         = "queue_table"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "user_id"
  range_key    = "event_id"

  attribute {
    name = "user_id"
    type = "S"
  }
  attribute {
    name = "event_id"
    type = "S"
  }
  attribute {
    name = "entered_at"
    type = "S"
  }

  global_secondary_index {
    name            = "by_event_ts"
    hash_key        = "event_id"
    range_key       = "entered_at"
    projection_type = "ALL"
  }
}

resource "aws_dynamodb_table" "tickets_locking_table" {
  name         = "tickets_locking_table"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "ticket_id"

  attribute {
    name = "ticket_id"
    type = "S"
  }
  attribute {
    name = "event_name"
    type = "S"
  }
  attribute {
    name = "ticket_status"
    type = "S"
  }

  global_secondary_index {
    name            = "status_index"
    hash_key        = "event_name"
    range_key       = "ticket_status"
    projection_type = "ALL"
  }
}

resource "aws_dynamodb_table" "cart_table" {
  name         = "cart_table"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "user_id"

  attribute {
    name = "user_id"
    type = "S"
  }
}

# --------------------
# IAM Role para Lambdas (execução + VPC + DynamoDB)
## Nota: se var.lambda_exec_role_arn estiver definido, pulamos a criação de IAM
# --------------------

locals {
  create_lambda_role = var.lambda_exec_role_arn == ""
}
data "aws_iam_policy_document" "lambda_assume_role" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "lambda_exec" {
  count              = local.create_lambda_role ? 1 : 0
  name               = "lambda-exec-role"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume_role.json
}

resource "aws_iam_role_policy_attachment" "lambda_basic_attach" {
  count      = local.create_lambda_role ? 1 : 0
  role       = aws_iam_role.lambda_exec[0].name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

resource "aws_iam_role_policy_attachment" "lambda_vpc_access_attach" {
  count      = local.create_lambda_role ? 1 : 0
  role       = aws_iam_role.lambda_exec[0].name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaVPCAccessExecutionRole"
}

resource "aws_iam_role_policy" "lambda_dynamodb_policy" {
  count = local.create_lambda_role ? 1 : 0
  name  = "lambda-dynamodb-policy"
  role  = aws_iam_role.lambda_exec[0].id
  policy = jsonencode({
    Version = "2012-10-17",
    Statement = [
      {
        Effect = "Allow",
        Action = ["dynamodb:GetItem","dynamodb:PutItem","dynamodb:UpdateItem","dynamodb:Query","dynamodb:Scan","dynamodb:DeleteItem"],
        Resource = [aws_dynamodb_table.queue_table.arn, aws_dynamodb_table.tickets_locking_table.arn, aws_dynamodb_table.cart_table.arn]
      }
    ]
  })
}

locals {
  lambda_exec_role_arn = var.lambda_exec_role_arn != "" ? var.lambda_exec_role_arn : aws_iam_role.lambda_exec[0].arn
}

# Política extra: permitir que Lambdas criem agendamentos e façam PassRole para o Scheduler
// (removed) scheduler policy — checkout Lambda not deployed for now


# --------------------
# Lambda Layer: pg8000 (Python 3.11)
# --------------------
resource "aws_lambda_layer_version" "pg8000_layer" {
  filename            = "deployments/python-pg8000-layer.zip"
  layer_name          = "python-pg8000"
  compatible_runtimes = ["python3.11"]
  description         = "pg8000 pure-Python driver for PostgreSQL"
}

# Helpers para RDS host/port a partir do endpoint (host:port)
locals {
  # RDS connection parameters provided via root variables
  rds_host_from_ep = var.rds_host
  rds_port_from_ep = tostring(var.rds_port)
}

# --------------------
# Lambdas
# --------------------
module "lambda_user_state_queue" {
  source        = "./modules/lambdas"
  function_name = "user_state_queue"
  role_arn      = local.lambda_exec_role_arn
  handler       = "lambda_function.lambda_handler"
  timeout       = 120
  zip_file      = "deployments/user_state_queue.zip"
  layers        = [aws_lambda_layer_version.pg8000_layer.arn]
  runtime       = "python3.11"

  environment_variables = {
    QUEUE_TABLE_NAME = aws_dynamodb_table.queue_table.name
    RDS_HOST         = local.rds_host_from_ep
    RDS_PORT         = local.rds_port_from_ep
    RDS_DB           = "user_db"
    RDS_USER         = var.db_username
    RDS_PASSWORD     = var.db_password
  }

  subnet_ids         = [module.vpc.private_subnet_ids[0]]
  security_group_ids = [module.security_groups.backend_sg_id]
}

module "lambda_has_tickets" {
  source        = "./modules/lambdas"
  function_name = "has_tickets"
  role_arn      = local.lambda_exec_role_arn
  handler       = "lambda_function.lambda_handler"
  timeout       = 120
  zip_file      = "deployments/has_tickets.zip"
  layers        = [aws_lambda_layer_version.pg8000_layer.arn]
  runtime       = "python3.11"

  environment_variables = {
    TICKETS_LOCKING_TABLE_NAME = aws_dynamodb_table.tickets_locking_table.name
    QUEUE_TABLE_NAME           = aws_dynamodb_table.queue_table.name
    RDS_HOST                   = local.rds_host_from_ep
    RDS_PORT                   = local.rds_port_from_ep
    RDS_DB                     = "user_db"
    RDS_USER                   = var.db_username
    RDS_PASSWORD               = var.db_password
  }

  subnet_ids         = [module.vpc.private_subnet_ids[0]]
  security_group_ids = [module.security_groups.backend_sg_id]
}

module "lambda_after_checkout" {
  source        = "./modules/lambdas"
  function_name = "after_checkout"
  role_arn      = local.lambda_exec_role_arn
  handler       = "lambda_function.lambda_handler"
  timeout       = 120
  zip_file      = "deployments/after_checkout.zip"
  layers        = [aws_lambda_layer_version.pg8000_layer.arn]
  runtime       = "python3.11"

  environment_variables = {
    TICKETS_LOCKING_TABLE_NAME = aws_dynamodb_table.tickets_locking_table.name
    RDS_HOST                   = local.rds_host_from_ep
    RDS_PORT                   = local.rds_port_from_ep
    RDS_DB                     = "user_db"
    RDS_USER                   = var.db_username
    RDS_PASSWORD               = var.db_password
  }

  subnet_ids         = [module.vpc.private_subnet_ids[0]]
  security_group_ids = [module.security_groups.backend_sg_id]
}

# --------------------
# API Gateway (REST) com rotas para cada Lambda (exceto checkout)
# --------------------
module "api_gateway" {
  source      = "./modules/api_gateway"
  name        = "tickets-api"
  description = "REST API para filas e verificação"
  stage_name  = "dev"
  depends_on  = [
    module.lambda_user_state_queue,
    module.lambda_has_tickets,
    module.lambda_after_checkout,
  ]

  routes = {
    user_state_queue = { path = "user_state_queue", method = "POST", lambda_arn = module.lambda_user_state_queue.lambda_arn }
    has_tickets      = { path = "has_tickets",      method = "POST", lambda_arn = module.lambda_has_tickets.lambda_arn }
    after_checkout   = { path = "after_checkout",   method = "POST", lambda_arn = module.lambda_after_checkout.lambda_arn }
  }
}
