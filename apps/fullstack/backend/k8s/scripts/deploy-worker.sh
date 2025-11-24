#!/bin/bash

# ============================================================================
# SCRIPT WORKER NODE - PREPARAÇÃO PARA JUNTAR AO CLUSTER
# Este script prepara o nó worker para se conectar ao master
# Busca automaticamente o comando de join do SSM Parameter Store
# ============================================================================

set -e

# ==========================
# CONFIGURAÇÕES
# ==========================

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
NC='\033[0m'

# Funções de output
print_header() {
    echo -e "\n${PURPLE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${PURPLE}  $1${NC}"
    echo -e "${PURPLE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"
}

print_info() {
    echo -e "${GREEN}[✓]${NC} $1"
}

print_error() {
    echo -e "${RED}[✗]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[!]${NC} $1"
}

print_step() {
    echo -e "\n${BLUE}[→]${NC} $1"
}

print_timing() {
    local duration=$1
    local stage=$2
    echo -e "${PURPLE}[⏱]${NC} $stage completado em ${duration}s"
}

get_timestamp() {
    date +%s
}

get_machine_ip() {
    local ip=""

    # Tentar obter IP privado da EC2 via metadata service
    ip=$(curl -s --max-time 2 http://169.254.169.254/latest/meta-data/local-ipv4 2>/dev/null)

    # Se não funcionou (não é EC2), tentar outras formas
    if [ -z "$ip" ]; then
        ip=$(hostname -I | awk '{print $1}' 2>/dev/null)
    fi

    # Fallback
    if [ -z "$ip" ] || [ "$ip" = "127.0.0.1" ]; then
        ip=$(ip route get 8.8.8.8 | awk '{print $7; exit}' 2>/dev/null)
    fi

    # Último fallback
    if [ -z "$ip" ]; then
        ip="127.0.0.1"
    fi

    echo "$ip"
}

print_success() {
    echo -e "\n${GREEN}╔════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║   WORKER CONECTADO COM SUCESSO!        ║${NC}"
    echo -e "${GREEN}╚════════════════════════════════════════╝${NC}\n"
}

# ==========================
# ATUALIZAÇÃO DO SISTEMA
# ==========================
update_system() {
    print_header "ATUALIZAÇÃO DO SISTEMA"
    local start_time=$(get_timestamp)

    print_step "Atualizando repositórios..."
    sudo apt-get update -qq

    print_step "Instalando pacotes essenciais..."
    sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -qq \
        curl \
        wget \
        git \
        net-tools \
        ca-certificates \
        gnupg \
        lsb-release \
        software-properties-common \
        apt-transport-https \
        jq \
        unzip

    print_step "Instalando AWS CLI..."
    if ! command -v aws &> /dev/null; then
        cd /tmp
        curl -s "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
        unzip -q awscliv2.zip
        sudo ./aws/install
        rm -rf aws awscliv2.zip
        print_info "AWS CLI instalado: $(aws --version)"
    else
        print_warning "AWS CLI já está instalado: $(aws --version)"
    fi

    local end_time=$(get_timestamp)
    local duration=$((end_time - start_time))
    print_timing $duration "Atualização do sistema"
    print_info "Sistema atualizado com sucesso"
}

# ==========================
# PREPARAÇÃO DO SISTEMA
# ==========================
prepare_system_for_k8s() {
    print_header "PREPARAÇÃO DO SISTEMA PARA KUBERNETES"
    local start_time=$(get_timestamp)

    print_step "Criando diretórios necessários..."
    sudo mkdir -p /var/lib/containerd
    sudo mkdir -p /var/lib/kubelet

    print_step "Desabilitando swap..."
    sudo swapoff -a 2>/dev/null || true

    if [ -f /etc/fstab ]; then
        sudo sed -i '/ swap / s/^/#/' /etc/fstab 2>/dev/null || true
    fi

    sudo rm -f /var/lib/swap /swap.img /swapfile 2>/dev/null || true

    print_step "Configurando módulos do kernel..."
    cat <<EOF | sudo tee /etc/modules-load.d/k8s.conf > /dev/null
overlay
br_netfilter
EOF

    sudo modprobe overlay
    sudo modprobe br_netfilter

    print_step "Configurando parâmetros de rede..."
    cat <<EOF | sudo tee /etc/sysctl.d/kubernetes.conf > /dev/null
net.bridge.bridge-nf-call-ip6tables = 1
net.bridge.bridge-nf-call-iptables = 1
net.ipv4.ip_forward = 1
EOF

    sudo sysctl --system

    local end_time=$(get_timestamp)
    local duration=$((end_time - start_time))
    print_timing $duration "Preparação do sistema"
    print_info "Sistema preparado para Kubernetes"
}

# ==========================
# INSTALAÇÃO DO CONTAINERD
# ==========================
install_containerd() {
    print_header "INSTALAÇÃO DO CONTAINERD"
    local start_time=$(get_timestamp)

    print_step "Instalando containerd..."
    sudo apt install -y containerd

    print_step "Configurando containerd..."
    sudo mkdir -p /etc/containerd
    containerd config default | sudo tee /etc/containerd/config.toml > /dev/null

    print_step "Habilitando systemd cgroup driver..."
    sudo sed -i 's/SystemdCgroup = false/SystemdCgroup = true/g' /etc/containerd/config.toml

    print_step "Reiniciando containerd..."
    sudo systemctl restart containerd
    sudo systemctl enable containerd

    sleep 3
    if systemctl is-active --quiet containerd; then
        print_info "Containerd está ativo e funcionando!"
    else
        print_error "Containerd falhou ao iniciar"
        sudo journalctl -u containerd --no-pager -l | tail -10
        return 1
    fi

    local end_time=$(get_timestamp)
    local duration=$((end_time - start_time))
    print_timing $duration "Instalação do containerd"
    print_info "Containerd instalado e configurado com sucesso"
}

# ==========================
# INSTALAÇÃO DO KUBERNETES
# ==========================
install_kubernetes() {
    print_header "INSTALAÇÃO DO KUBERNETES (KUBEADM)"
    local start_time=$(get_timestamp)

    if command -v kubeadm &> /dev/null; then
        print_warning "Kubernetes já está instalado"
        return 0
    fi

    print_step "Configurando repositório do Kubernetes..."
    curl -fsSL https://pkgs.k8s.io/core:/stable:/v1.31/deb/Release.key | sudo gpg --dearmor -o /etc/apt/keyrings/kubernetes-apt-keyring.gpg
    sudo chmod 644 /etc/apt/keyrings/kubernetes-apt-keyring.gpg

    echo 'deb [signed-by=/etc/apt/keyrings/kubernetes-apt-keyring.gpg] https://pkgs.k8s.io/core:/stable:/v1.31/deb/ /' | sudo tee /etc/apt/sources.list.d/kubernetes.list
    sudo chmod 644 /etc/apt/sources.list.d/kubernetes.list

    print_step "Instalando kubelet e kubeadm..."
    sudo apt update -qq
    sudo apt install -y kubelet kubeadm

    sudo apt-mark hold kubelet kubeadm

    print_step "Configurando kubelet..."
    sudo mkdir -p /etc/systemd/system/kubelet.service.d

    cat <<EOF | sudo tee /etc/systemd/system/kubelet.service.d/20-extra-args.conf > /dev/null
[Service]
Environment="KUBELET_EXTRA_ARGS=--fail-swap-on=false --cgroup-driver=systemd --runtime-cgroups=/systemd/system.slice --kubelet-cgroups=/systemd/system.slice"
EOF

    sudo systemctl daemon-reload
    sudo systemctl enable kubelet

    local end_time=$(get_timestamp)
    local duration=$((end_time - start_time))
    print_timing $duration "Instalação do Kubernetes"
    print_info "Kubernetes instalado com sucesso"
}

# ==========================
# BUSCAR E EXECUTAR JOIN DO SSM
# ==========================
execute_join_command() {
    print_header "CONECTAR AO CLUSTER MASTER"

    local worker_ip=$(get_machine_ip)
    local ssm_param_name="/kubernetes/cluster/join-command"
    local region=$(curl -s --max-time 2 http://169.254.169.254/latest/meta-data/placement/region 2>/dev/null)

    if [ -z "$region" ]; then
        region="us-east-1"
        print_warning "Região não detectada, usando default: $region"
    fi

    echo -e "${PURPLE}INFORMAÇÕES DESTE WORKER:${NC}"
    echo "  IP: $worker_ip"
    echo "  Hostname: $(hostname)"
    echo "  Região AWS: $region"
    echo ""

    print_warning "IMPORTANTE: Certifique-se de que:"
    echo "  - O Security Group permite tráfego entre master e worker"
    echo "  - Portas necessárias estão abertas:"
    echo "    • 6443 (API Server - do Master)"
    echo "    • 10250 (Kubelet API)"
    echo "    • 30000-32767 (NodePort Services)"
    echo "  - A instância tem permissão IAM para ssm:GetParameter"
    echo ""

    print_step "Aguardando master publicar comando no SSM Parameter Store..."
    echo -e "${YELLOW}Buscando em: $ssm_param_name${NC}"
    echo ""

    local max_wait_time=1800  # 30 minutos máximo
    local wait_time=0
    local check_interval=10
    local join_command=""

    # Loop para aguardar comando aparecer no SSM
    while [ $wait_time -lt $max_wait_time ]; do
        # Tentar buscar o parâmetro do SSM
        join_command=$(aws ssm get-parameter \
            --name "$ssm_param_name" \
            --region "$region" \
            --query "Parameter.Value" \
            --output text 2>/dev/null)

        if [ $? -eq 0 ] && [ -n "$join_command" ] && [[ "$join_command" =~ kubeadm\ join ]]; then
            echo ""
            print_info "✓ Comando de join encontrado no SSM!"
            echo ""
            echo -e "${GREEN}Comando recebido:${NC}"
            echo "$join_command"
            echo ""
            break
        fi

        # Mostrar progresso
        local minutes=$((wait_time / 60))
        local seconds=$((wait_time % 60))
        echo -ne "\r${YELLOW}Aguardando... [${minutes}m ${seconds}s / $(($max_wait_time / 60))m]${NC}"

        sleep $check_interval
        wait_time=$((wait_time + check_interval))
    done

    # Verificar se timeout foi atingido
    if [ $wait_time -ge $max_wait_time ]; then
        echo ""
        print_error "Timeout: Comando de join não encontrado após $((max_wait_time / 60)) minutos"
        echo ""
        echo "Verifique:"
        echo "  - Master node executou o script completamente"
        echo "  - Master conseguiu publicar no SSM (verifique logs)"
        echo "  - IAM role da instância tem permissão ssm:GetParameter"
        echo ""
        echo "Para conectar manualmente, obtenha o comando no master:"
        echo "  sudo kubeadm token create --print-join-command"
        return 1
    fi

    # Validar comando final
    if [ -z "$join_command" ] || [[ ! "$join_command" =~ kubeadm\ join ]]; then
        print_error "Comando de join inválido ou vazio"
        return 1
    fi

    print_info "✓ Comando validado com sucesso!"

    # Adicionar sudo se não estiver presente
    if [[ ! "$join_command" =~ ^sudo ]]; then
        join_command="sudo $join_command"
    fi

    # Limpar configurações antigas se existirem
    print_step "Limpando configurações anteriores do Kubernetes..."
    sudo kubeadm reset -f --cri-socket unix:///run/containerd/containerd.sock 2>/dev/null || true

    # Limpar resíduos
    sudo rm -rf /etc/kubernetes/ 2>/dev/null || true
    sudo rm -rf /var/lib/kubelet/ 2>/dev/null || true
    sudo rm -rf /etc/cni/net.d/ 2>/dev/null || true

    print_info "Sistema limpo e pronto para join"

    print_step "Executando comando de join..."
    echo ""

    if eval "$join_command"; then
        print_success
        echo -e "${GREEN}WORKER CONECTADO COM SUCESSO AO CLUSTER!${NC}"
        echo ""

        print_step "Aguardando CNI configurar rede no worker..."
        print_info "O Calico precisa baixar imagens e configurar a rede (pode levar 2-3 minutos)"
        echo ""

        # Reiniciar containerd e kubelet para garantir que tudo está funcionando
        print_info "Reiniciando containerd e kubelet para garantir configuração correta..."
        sudo systemctl restart containerd
        sleep 3
        sudo systemctl restart kubelet
        sleep 5

        print_info "Aguardando CNI inicializar (isso é normal e esperado)..."
        # Aguardar tempo razoável para CNI configurar
        local wait_time=0
        while [ $wait_time -lt 120 ]; do
            echo -n "."
            sleep 3
            wait_time=$((wait_time + 3))
        done
        echo ""
        echo ""

        print_info "Worker deve estar Ready agora (ou quase)!"
        print_warning "Se ainda estiver NotReady, aguarde mais 1-2 minutos"
        echo ""
        echo -e "${YELLOW}VERIFICAÇÕES NO MASTER NODE:${NC}"
        echo ""
        echo "1. Verificar se worker está Ready:"
        echo "   kubectl get nodes"
        echo ""
        echo "2. Verificar pods do Calico no worker:"
        echo "   kubectl get pods -n kube-system -o wide | grep $worker_ip"
        echo ""
        echo "3. Verificar se pods da aplicação foram agendados:"
        echo "   kubectl get pods -n backend -o wide"
        echo ""
        echo "4. Se worker ainda estiver NotReady, aguarde mais 1-2 minutos"
        echo "   O CNI pode levar tempo dependendo da velocidade de download"
        echo ""
        echo -e "${YELLOW}APÓS PODS ESTAREM RUNNING:${NC}"
        echo ""
        echo "Teste a aplicação via NodePort neste worker:"
        echo "  curl http://$worker_ip:30080/health"
        echo "  curl http://$worker_ip:30080/api/events"
        echo "  curl -X POST http://$worker_ip:30080/api/payment"
        echo ""
    else
        print_error "Falha ao executar comando de join"
        echo ""
        echo "Verifique:"
        echo "  - Conectividade de rede com o master"
        echo "  - Security Group permite porta 6443 do master"
        echo "  - Token ainda é válido (tokens expiram em 24h)"
        echo ""
        echo "Para gerar novo token no master:"
        echo "  sudo kubeadm token create --print-join-command"
        return 1
    fi
}

# ==========================
# VERIFICAÇÃO FINAL
# ==========================
final_verification() {
    print_header "VERIFICAÇÃO DO WORKER NODE"

    print_step "Verificando containerd:"
    if systemctl is-active --quiet containerd; then
        print_info "✓ Containerd está rodando"
    else
        print_error "✗ Containerd não está rodando"
    fi

    print_step "Verificando kubelet:"
    if systemctl is-enabled --quiet kubelet; then
        print_info "✓ Kubelet está habilitado"
    else
        print_warning "✗ Kubelet não está habilitado"
    fi

    print_step "Verificando swap:"
    if [ -z "$(swapon --show)" ]; then
        print_info "✓ Swap está desabilitado"
    else
        print_warning "✗ Swap ainda está ativo"
        swapon --show
    fi

    print_step "Verificando módulos do kernel:"
    if lsmod | grep -q br_netfilter; then
        print_info "✓ br_netfilter carregado"
    else
        print_warning "✗ br_netfilter não carregado"
    fi

    if lsmod | grep -q overlay; then
        print_info "✓ overlay carregado"
    else
        print_warning "✗ overlay não carregado"
    fi
}

# ==========================
# FUNÇÃO PRINCIPAL
# ==========================
main() {
    print_header "INICIANDO PREPARAÇÃO DO WORKER NODE"
    local script_start_time=$(get_timestamp)

    echo "Este script irá:"
    echo "  1. Atualizar o sistema"
    echo "  2. Preparar sistema para Kubernetes"
    echo "  3. Instalar containerd"
    echo "  4. Instalar Kubernetes (kubeadm, kubelet)"
    echo "  5. Aguardar e buscar comando de join do master via SSM"
    echo "  6. Conectar este worker ao cluster automaticamente"
    echo ""
    print_info "Iniciando preparação automaticamente...\n"

    # Executar todas as etapas
    update_system
    prepare_system_for_k8s
    install_containerd
    install_kubernetes
    final_verification
    execute_join_command

    # Tempo total
    local script_end_time=$(get_timestamp)
    local total_duration=$((script_end_time - script_start_time))
    local minutes=$((total_duration / 60))
    local seconds=$((total_duration % 60))

    echo ""
    print_header "RESUMO DE TEMPO"
    echo -e "${PURPLE}[⏱]${NC} Tempo total de execução: ${minutes}m ${seconds}s"
}

# ==========================
# EXECUTAR
# ==========================
main "$@"
