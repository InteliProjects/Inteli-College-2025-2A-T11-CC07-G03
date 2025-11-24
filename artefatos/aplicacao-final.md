# Aplicação Final – Plataforma Flow

## Visão geral
O vídeo registrado (5’42”) demonstra a versão final da plataforma Flow, concebida para resolver gargalos de escala na venda de ingressos. A solução adota uma arquitetura distribuída baseada em microsserviços dockerizados, infraestrutura declarativa com Terraform e orquestração via Kubernetes, garantindo elasticidade, observabilidade e tolerância a falhas em picos de demanda.

## Componentes principais
- **Frontend Next.js** entregue em container Nginx, responsável por renderizar a experiência de compra.
- **NGNIX** Que controla roteamento.
- **Microsserviços de domínio (Tickets, Checkout, Payment, Register)** expostos via REST, cada um com seu próprio ciclo de deploy.

## Conteinerização e entrega
- Cada componente possui `Dockerfile` próprio, com multi-stage build para reduzir imagem final.
- `docker-compose.yml` (apps/fullstack/backend/docker-compose.yml) integra serviços core, banco e ferramentas auxiliares para ambientes locais.

## Demonstração em vídeo
Link: https://drive.google.com/file/d/1FJpvbpkIUwsHU5S505Fjoau0_8nrLfgd/view?usp=sharing