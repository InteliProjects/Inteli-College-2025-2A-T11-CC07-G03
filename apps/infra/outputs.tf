output "api_invoke_url" {
  description = "Base URL para invocar a API (REST)"
  value       = module.api_gateway.invoke_url
}
