#!/bin/bash
# ==============================
# Atualização e pacotes básicos
# ==============================
apt-get update -y
apt-get upgrade -y
apt-get install -y curl software-properties-common

# ------------------------------
# Node.js + npm (última LTS)
# ------------------------------
curl -fsSL https://deb.nodesource.com/setup_lts.x | bash -
apt-get install -y nodejs

# ------------------------------
# Git
# ------------------------------
apt-get install -y git

# ------------------------------
# Docker Engine + Compose
# ------------------------------
apt-get install -y \
    ca-certificates \
    gnupg \
    lsb-release

install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg

echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
  https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null

apt-get update -y
# Instala Docker Engine + CLI + plugin Docker Compose v2
apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Adiciona o usuário padrão ao grupo docker (sem sudo)
usermod -aG docker ubuntu

# ------------------------------
# Nginx
# ------------------------------
apt-get install -y nginx
systemctl enable nginx
systemctl start nginx

# ------------------------------
# Limpeza
# ------------------------------
apt-get autoremove -y
apt-get clean
