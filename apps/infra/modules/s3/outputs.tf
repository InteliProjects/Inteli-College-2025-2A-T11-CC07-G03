output "vpc_logs_bucket_arn" {
  value = aws_s3_bucket.vpc_logs.arn
}

output "frontend_s3_bucket_arn" {
  value = aws_s3_bucket.frontend_s3.arn
}