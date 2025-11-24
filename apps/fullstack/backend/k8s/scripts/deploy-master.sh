#!/bin/bash

# ============================================================================
# SCRIPT MASTER NODE - INSTALAÇÃO, CONFIGURAÇÃO E DEPLOY COMPLETO
# Este script configura o control plane e faz o deploy das aplicações
# Ao final, exibe o comando de join para conectar workers
# ============================================================================

# set -e removido para permitir tratamento de erro mais granular

# ==========================
# CONFIGURAÇÕES
# ==========================
WAIT_TIMEOUT=300  # Timeout em segundos para aguardar pods
CHECK_INTERVAL=5  # Intervalo entre verificações
K8S_TIMEOUT=300   # Timeout em segundos para Kubernetes inicializar
POD_NETWORK_CIDR="192.168.0.0/16"

# Parâmetros do Frontend (passados via linha de comando)
API_URL="${1:-}"
BUCKET_NAME="${2:-}"
S3_WEBSITE_URL=""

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
    echo -e "${GREEN}║         SUCESSO COMPLETO!              ║${NC}"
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
# INSTALAÇÃO DO DOCKER
# ==========================
install_docker() {
    print_header "INSTALAÇÃO DO DOCKER"
    local start_time=$(get_timestamp)

    # Verificar se Docker já está instalado
    if command -v docker &> /dev/null; then
        print_warning "Docker já está instalado: $(docker --version)"
        return 0
    fi

    print_step "Instalando Docker..."

    # Remover versões antigas
    sudo apt-get remove -y docker docker-engine docker.io containerd runc 2>/dev/null || true

    # Adicionar chave GPG
    sudo mkdir -p /etc/apt/keyrings
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg

    # Adicionar repositório
    echo \
      "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
      $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

    # Instalar Docker
    sudo apt-get update -qq
    sudo apt-get install -y -qq docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

    # Configurar Docker para K8s
    sudo mkdir -p /etc/docker
    cat <<EOF | sudo tee /etc/docker/daemon.json > /dev/null
{
  "exec-opts": ["native.cgroupdriver=systemd"],
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "100m"
  },
  "storage-driver": "overlay2"
}
EOF

    sudo systemctl daemon-reload
    sudo systemctl restart docker
    sudo systemctl enable docker

    # Adicionar usuário ao grupo docker
    sudo usermod -aG docker $USER 2>/dev/null || true

    local end_time=$(get_timestamp)
    local duration=$((end_time - start_time))
    print_timing $duration "Instalação do Docker"
    print_info "Docker instalado com sucesso"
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

    print_step "Instalando kubelet, kubeadm e kubectl..."
    sudo apt update -qq
    sudo apt install -y kubelet kubeadm kubectl

    sudo apt-mark hold kubelet kubeadm kubectl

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
# INICIALIZAÇÃO DO CONTROL PLANE
# ==========================
init_control_plane() {
    print_header "INICIALIZAÇÃO DO CONTROL PLANE (MASTER NODE)"
    local start_time=$(get_timestamp)

    local machine_ip=$(get_machine_ip)
    print_info "Usando IP do Master: $machine_ip"

    print_step "Verificação final de swap..."
    sudo swapoff --all 2>/dev/null || true

    if ! systemctl is-active --quiet containerd; then
        print_error "Containerd não está ativo. Tentando reiniciar..."
        sudo systemctl restart containerd
        sleep 5
    fi

    sudo kubeadm reset -f --cri-socket unix:///run/containerd/containerd.sock 2>/dev/null || true

    print_step "Executando kubeadm init no Master Node..."

    if sudo kubeadm init \
        --apiserver-advertise-address="$machine_ip" \
        --pod-network-cidr=$POD_NETWORK_CIDR \
        --cri-socket unix:///run/containerd/containerd.sock \
        --ignore-preflight-errors=SystemVerification,Swap,NumCPU \
        --v=5 > /tmp/kubeadm-init.log 2>&1; then
        print_info "kubeadm init executado com sucesso!"
    else
        print_error "kubeadm init falhou. Verificando logs..."
        cat /tmp/kubeadm-init.log
        return 1
    fi

    print_step "Configurando kubectl..."
    mkdir -p $HOME/.kube
    sudo cp -i /etc/kubernetes/admin.conf $HOME/.kube/config
    sudo chown $(id -u):$(id -g) $HOME/.kube/config

    sudo mkdir -p /root/.kube
    sudo cp -i /etc/kubernetes/admin.conf /root/.kube/config

    export KUBECONFIG=$HOME/.kube/config

    print_step "Verificando conectividade do kubectl..."
    local kubectl_retries=0
    while [ $kubectl_retries -lt 10 ]; do
        if kubectl cluster-info >/dev/null 2>&1; then
            print_info "kubectl configurado e funcionando!"
            break
        else
            kubectl_retries=$((kubectl_retries + 1))
            print_warning "kubectl ainda não está conectando (tentativa $kubectl_retries/10)"

            if [ $kubectl_retries -lt 10 ]; then
                sudo cp -f /etc/kubernetes/admin.conf $HOME/.kube/config
                sudo chown $(id -u):$(id -g) $HOME/.kube/config
                export KUBECONFIG=$HOME/.kube/config
                sleep 5
            else
                print_error "kubectl falhou ao conectar após 10 tentativas"
                return 1
            fi
        fi
    done

    echo "alias k='kubectl'" >> ~/.bashrc 2>/dev/null || true

    print_step "Verificando se CoreDNS foi instalado pelo kubeadm..."
    local coredns_wait=0
    while [ $coredns_wait -lt 30 ]; do
        if kubectl get deployment coredns -n kube-system >/dev/null 2>&1; then
            print_info "CoreDNS detectado e instalado"
            break
        else
            if [ $coredns_wait -eq 0 ]; then
                print_warning "CoreDNS não detectado, aguardando..."
            fi
            sleep 2
            coredns_wait=$((coredns_wait + 2))
        fi
    done

    if ! kubectl get deployment coredns -n kube-system >/dev/null 2>&1; then
        print_error "CoreDNS não foi instalado automaticamente pelo kubeadm"
        print_warning "Instalando CoreDNS manualmente..."

        # Baixar e aplicar CoreDNS
        curl -sL https://raw.githubusercontent.com/coredns/deployment/master/kubernetes/coredns.yaml.sed | \
        sed 's/CLUSTER_DOMAIN/cluster.local/g' | \
        sed 's/REVERSE_CIDRS/in-addr.arpa ip6.arpa/g' | \
        sed 's/FEDERATIONS//g' | \
        sed 's/UPSTREAMNAMESERVER/\/etc\/resolv.conf/g' | \
        sed 's/STUBDOMAINS//g' | \
        kubectl apply -f - || print_warning "Falha ao instalar CoreDNS manualmente"
    fi

    print_step "Instalando Calico CNI..."
    kubectl apply --validate=false -f https://raw.githubusercontent.com/projectcalico/calico/v3.28.0/manifests/calico.yaml

    print_info "IMPORTANTE: Master node manterá o taint (não executará pods de aplicação)"
    print_info "Pods serão executados apenas nos Workers quando conectados"

    print_step "Aguardando pods do sistema ficarem prontos..."
    local calico_wait=0
    while [ $calico_wait -lt 180 ]; do
        if kubectl get pods -n kube-system --no-headers 2>/dev/null | grep -v "Running\|Completed" | grep -q ""; then
            echo -e "${YELLOW}Aguardando pods do sistema... ($calico_wait/180s)${NC}"
            sleep 5
            calico_wait=$((calico_wait + 5))
        else
            print_info "Todos os pods do sistema estão prontos!"
            break
        fi
    done

    print_step "Verificando status do node master..."
    local node_wait=0
    while [ $node_wait -lt 120 ]; do
        if node_status=$(kubectl get nodes --no-headers 2>/dev/null); then
            if echo "$node_status" | grep -q "Ready"; then
                print_info "Master Node está Ready!"
                echo "$node_status"
                break
            else
                echo -e "${YELLOW}Master ainda não está Ready... ($node_wait/120s)${NC}"
            fi
        fi
        sleep 5
        node_wait=$((node_wait + 5))
    done

    local end_time=$(get_timestamp)
    local duration=$((end_time - start_time))
    print_timing $duration "Inicialização do control plane"
    print_info "Control Plane inicializado com sucesso"
}

# ==========================
# CRIAR MANIFESTO K8S
# ==========================
create_k8s_manifest() {
    print_header "CRIANDO MANIFESTO KUBERNETES"
    local start_time=$(get_timestamp)

    print_step "Criando arquivo de manifesto com imagens do DockerHub..."

    # Configurar URL do S3 Website se BUCKET_NAME foi fornecido
    if [ -n "$BUCKET_NAME" ]; then
        # Detectar região ou usar default
        local region=$(curl -s --max-time 2 http://169.254.169.254/latest/meta-data/placement/region 2>/dev/null)
        if [ -z "$region" ]; then
            region="us-east-1"
        fi
        S3_WEBSITE_URL="${BUCKET_NAME}.s3-website-${region}.amazonaws.com"
        print_info "Frontend S3 URL: http://${S3_WEBSITE_URL}"
    fi

    cat > /tmp/k8s-deployment.yaml <<'EOFMANIFEST'
# ===========================
# Namespace
# ===========================
apiVersion: v1
kind: Namespace
metadata:
  name: backend
---
# ===========================
# ConfigMap do Nginx
# ===========================
apiVersion: v1
kind: ConfigMap
metadata:
  name: nginx-config
  namespace: backend
data:
  default.conf: |
    upstream events {
        server events.backend.svc.cluster.local:3005;
    }

    upstream payment_mock {
        server payment-mock.backend.svc.cluster.local:5001;
    }

    upstream register {
        server register.backend.svc.cluster.local:3001;
    }

    upstream login {
        server login.backend.svc.cluster.local:3002;
    }

    upstream forgot_password {
        server forgot-password.backend.svc.cluster.local:3004;
    }

    upstream delete_user {
        server delete-user.backend.svc.cluster.local:3003;
    }

    upstream cart_create {
        server cart-create.backend.svc.cluster.local:4002;
    }

    upstream cart_list {
        server cart-list.backend.svc.cluster.local:4001;
    }

    upstream cart_update {
        server cart-update.backend.svc.cluster.local:4003;
    }

    upstream cart_delete {
        server cart-delete.backend.svc.cluster.local:4004;
    }

    upstream ticket_create {
        server ticket-create.backend.svc.cluster.local:5002;
    }

    upstream ticket_list {
        server ticket-list.backend.svc.cluster.local:5001;
    }

    upstream ticket_update {
        server ticket-update.backend.svc.cluster.local:5003;
    }

    upstream ticket_delete {
        server ticket-delete.backend.svc.cluster.local:5004;
    }

    server {
        listen 80;
        server_name _;

        location /health {
            access_log off;
            return 200 "healthy\n";
            add_header Content-Type text/plain;
        }

        # Events Service
        location /api/events {
            rewrite ^/api/events$ /events break;
            proxy_pass http://events;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        location ~ ^/api/events/(.+)$ {
            rewrite ^/api/events/(.+)$ /events/$1 break;
            proxy_pass http://events;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Payment Service
        location /api/payment {
            rewrite ^/api/payment$ /payment break;
            proxy_pass http://payment_mock;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_read_timeout 40s;
            proxy_connect_timeout 10s;
            proxy_send_timeout 10s;
        }

        # Auth Services
        # Nota: Os serviços auth esperam rotas com o prefixo /auth interno

        # Auth - Register (POST /api/auth/register -> /auth/register)
        location = /api/auth/register {
            rewrite ^/api/auth/register$ /auth/register break;
            proxy_pass http://register;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Auth - Login (POST /api/auth/login -> /auth/login)
        location = /api/auth/login {
            rewrite ^/api/auth/login$ /auth/login break;
            proxy_pass http://login;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Auth - Reset Password (POST /api/auth/reset-password -> /auth/reset-password)
        location = /api/auth/reset-password {
            rewrite ^/api/auth/reset-password$ /auth/reset-password break;
            proxy_pass http://forgot_password;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Auth - Delete User (POST /api/auth/delete -> /auth/delete-user)
        location = /api/auth/delete {
            rewrite ^/api/auth/delete$ /auth/delete-user break;
            proxy_pass http://delete_user;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Cart Services
        # Cada operação tem sua própria URL específica para evitar conflitos

        # Cart - Create (POST /api/cart/create)
        location = /api/cart/create {
            rewrite ^/api/cart/create$ /cart break;
            proxy_pass http://cart_create;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Cart - List all (GET /api/cart/list)
        location = /api/cart/list {
            rewrite ^/api/cart/list$ /cart break;
            proxy_pass http://cart_list;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Cart - List by user (GET /api/cart/list/user/:userId)
        location ~ ^/api/cart/list/user/(.+)$ {
            rewrite ^/api/cart/list/user/(.+)$ /cart/user/$1 break;
            proxy_pass http://cart_list;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Cart - Get by ID (GET /api/cart/list/:id)
        location ~ ^/api/cart/list/(.+)$ {
            rewrite ^/api/cart/list/(.+)$ /cart/$1 break;
            proxy_pass http://cart_list;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Cart - Update by ID (PUT /api/cart/update/:id)
        location ~ ^/api/cart/update/(.+)$ {
            rewrite ^/api/cart/update/(.+)$ /cart/$1 break;
            proxy_pass http://cart_update;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Cart - Delete all (DELETE /api/cart/delete/all)
        location = /api/cart/delete/all {
            rewrite ^/api/cart/delete/all$ /cart break;
            proxy_pass http://cart_delete;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Cart - Delete by user (DELETE /api/cart/delete/user/:userId)
        location ~ ^/api/cart/delete/user/(.+)$ {
            rewrite ^/api/cart/delete/user/(.+)$ /cart/user/$1 break;
            proxy_pass http://cart_delete;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Cart - Delete by ID (DELETE /api/cart/delete/:id)
        location ~ ^/api/cart/delete/(.+)$ {
            rewrite ^/api/cart/delete/(.+)$ /cart/$1 break;
            proxy_pass http://cart_delete;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Ticket Services
        # Cada operação tem sua própria URL específica para evitar conflitos

        # Ticket - Create (POST /api/ticket/create)
        location = /api/ticket/create {
            rewrite ^/api/ticket/create$ /ticket break;
            proxy_pass http://ticket_create;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Ticket - List all (GET /api/ticket/list)
        location = /api/ticket/list {
            rewrite ^/api/ticket/list$ /ticket break;
            proxy_pass http://ticket_list;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Ticket - List by event (GET /api/ticket/list/event/:eventId)
        location ~ ^/api/ticket/list/event/(.+)$ {
            rewrite ^/api/ticket/list/event/(.+)$ /ticket/event/$1 break;
            proxy_pass http://ticket_list;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Ticket - Get by ID (GET /api/ticket/list/:id)
        location ~ ^/api/ticket/list/(.+)$ {
            rewrite ^/api/ticket/list/(.+)$ /ticket/$1 break;
            proxy_pass http://ticket_list;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Ticket - Update by ID (PUT /api/ticket/update/:id)
        location ~ ^/api/ticket/update/(.+)$ {
            rewrite ^/api/ticket/update/(.+)$ /ticket/$1 break;
            proxy_pass http://ticket_update;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Ticket - Delete all (DELETE /api/ticket/delete/all)
        location = /api/ticket/delete/all {
            rewrite ^/api/ticket/delete/all$ /ticket break;
            proxy_pass http://ticket_delete;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Ticket - Delete by event (DELETE /api/ticket/delete/event/:eventId)
        location ~ ^/api/ticket/delete/event/(.+)$ {
            rewrite ^/api/ticket/delete/event/(.+)$ /ticket/event/$1 break;
            proxy_pass http://ticket_delete;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Ticket - Delete by ID (DELETE /api/ticket/delete/:id)
        location ~ ^/api/ticket/delete/(.+)$ {
            rewrite ^/api/ticket/delete/(.+)$ /ticket/$1 break;
            proxy_pass http://ticket_delete;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        #----------------------------------------------------
        # Frontend - Arquivos Estáticos (JS, CSS, Imagens, etc.)
        #----------------------------------------------------
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff2|woff|ttf|eot|map)$ {
            proxy_pass http://__S3_WEBSITE_URL__;
            proxy_set_header Host __S3_WEBSITE_URL__;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_buffering off;
            expires max;
            add_header Cache-Control "public";
        }

        #----------------------------------------------------
        # Frontend - Rota SPA Principal (Proxy para S3 com fallback)
        #----------------------------------------------------
        location / {
            proxy_pass http://__S3_WEBSITE_URL__;
            proxy_set_header Host __S3_WEBSITE_URL__;
            error_page 404 = @spa;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_buffering off;
        }

        #----------------------------------------------------
        # Frontend - Fallback SPA (@spa)
        #----------------------------------------------------
        location @spa {
            rewrite / /index.html break;
            proxy_pass http://__S3_WEBSITE_URL__;
            proxy_set_header Host __S3_WEBSITE_URL__;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_buffering off;
        }
    }
---
# ===========================
# Secret para Event Service
# ===========================
apiVersion: v1
kind: Secret
metadata:
  name: event-env
  namespace: backend
type: Opaque
stringData:
  AWS_ENDPOINT: "http://dynamodb-local.backend.svc.cluster.local:8000"
  EVENTS_TABLE_NAME: "Events"
  AWS_REGION: "us-east-1"
  AWS_ACCESS_KEY_ID: "dummy"
  AWS_SECRET_ACCESS_KEY: "dummy"
  EVENT_PORT: "3005"
---
# ===========================
# Secret para Auth Services
# ===========================
apiVersion: v1
kind: Secret
metadata:
  name: auth-env
  namespace: backend
type: Opaque
stringData:
  DB_HOST: "auth-db.backend.svc.cluster.local"
  DB_USER: "postgres"
  DB_PASSWORD: "authpostgres"
  DB_NAME: "auth-db"
  REGISTER_PORT: "3001"
  LOGIN_PORT: "3002"
  FORGOT_PASSWORD_PORT: "3003"
  DELETE_USER_PORT: "3004"
---
# ===========================
# Secret para Cart Services
# ===========================
apiVersion: v1
kind: Secret
metadata:
  name: cart-env
  namespace: backend
type: Opaque
stringData:
  DYNAMODB_ENDPOINT: "http://dynamodb-local.backend.svc.cluster.local:8000"
  DYNAMODB_TABLE_NAME: "cart-items"
  AWS_REGION: "us-east-1"
  AWS_ACCESS_KEY_ID: "dummy"
  AWS_SECRET_ACCESS_KEY: "dummy"
  CREATE_CART_PORT: "4002"
  LIST_CART_PORT: "4001"
  UPDATE_CART_PORT: "4003"
  DELETE_CART_PORT: "4004"
---
# ===========================
# Secret para Ticket Services
# ===========================
apiVersion: v1
kind: Secret
metadata:
  name: ticket-env
  namespace: backend
type: Opaque
stringData:
  DYNAMODB_ENDPOINT: "http://dynamodb-local.backend.svc.cluster.local:8000"
  DYNAMODB_TABLE_NAME: "tickets"
  AWS_REGION: "us-east-1"
  AWS_ACCESS_KEY_ID: "dummy"
  AWS_SECRET_ACCESS_KEY: "dummy"
  CREATE_TICKET_PORT: "5002"
  LIST_TICKET_PORT: "5001"
  UPDATE_TICKET_PORT: "5003"
  DELETE_TICKET_PORT: "5004"
---
# ===========================
# Auth Database (PostgreSQL)
# ===========================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: auth-db
  namespace: backend
spec:
  replicas: 1
  selector:
    matchLabels:
      app: auth-db
  template:
    metadata:
      labels:
        app: auth-db
    spec:
      containers:
      - name: postgres
        image: postgres:15-alpine
        ports:
        - containerPort: 5432
        env:
        - name: POSTGRES_USER
          value: "postgres"
        - name: POSTGRES_PASSWORD
          value: "authpostgres"
        - name: POSTGRES_DB
          value: "auth-db"
        - name: PGDATA
          value: /var/lib/postgresql/data/pgdata
        volumeMounts:
        - name: postgres-storage
          mountPath: /var/lib/postgresql/data
        resources:
          requests:
            memory: "32Mi"
            cpu: "25m"
          limits:
            memory: "64Mi"
            cpu: "50m"
      volumes:
      - name: postgres-storage
        emptyDir: {}
---
apiVersion: v1
kind: Service
metadata:
  name: auth-db
  namespace: backend
spec:
  type: ClusterIP
  selector:
    app: auth-db
  ports:
    - port: 5432
      targetPort: 5432
---
# ===========================
# DynamoDB Local
# ===========================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: dynamodb-local
  namespace: backend
spec:
  replicas: 1
  selector:
    matchLabels:
      app: dynamodb-local
  template:
    metadata:
      labels:
        app: dynamodb-local
    spec:
      containers:
      - name: dynamodb
        image: amazon/dynamodb-local:latest
        ports:
        - containerPort: 8000
        command: ["java"]
        args: ["-jar", "DynamoDBLocal.jar", "-sharedDb", "-inMemory"]
        resources:
          requests:
            memory: "128Mi"
            cpu: "100m"
          limits:
            memory: "256Mi"
            cpu: "200m"
---
apiVersion: v1
kind: Service
metadata:
  name: dynamodb-local
  namespace: backend
spec:
  type: ClusterIP
  selector:
    app: dynamodb-local
  ports:
    - port: 8000
      targetPort: 8000
---
# ===========================
# Nginx Gateway
# ===========================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nginx-gateway
  namespace: backend
spec:
  replicas: 1
  selector:
    matchLabels:
      app: nginx-gateway
  template:
    metadata:
      labels:
        app: nginx-gateway
    spec:
      containers:
      - name: nginx
        image: nginx:alpine
        ports:
        - containerPort: 80
        volumeMounts:
        - name: nginx-config
          mountPath: /etc/nginx/conf.d
        resources:
          requests:
            memory: "32Mi"
            cpu: "25m"
          limits:
            memory: "64Mi"
            cpu: "50m"
      volumes:
      - name: nginx-config
        configMap:
          name: nginx-config
---
apiVersion: v1
kind: Service
metadata:
  name: nginx-gateway
  namespace: backend
spec:
  type: NodePort
  selector:
    app: nginx-gateway
  ports:
    - name: http
      port: 80
      targetPort: 80
      nodePort: 30080
---
# ===========================
# Events Service
# ===========================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: events
  namespace: backend
spec:
  replicas: 1
  selector:
    matchLabels:
      app: events
  template:
    metadata:
      labels:
        app: events
    spec:
      containers:
      - name: events
        image: mbepplerp/events:latest
        imagePullPolicy: Always
        securityContext:
          runAsNonRoot: false
        ports:
        - containerPort: 3005
        envFrom:
        - secretRef:
            name: event-env
        resources:
          requests:
            memory: "32Mi"
            cpu: "25m"
          limits:
            memory: "64Mi"
            cpu: "50m"
---
apiVersion: v1
kind: Service
metadata:
  name: events
  namespace: backend
spec:
  type: ClusterIP
  selector:
    app: events
  ports:
    - port: 3005
      targetPort: 3005
---
# ===========================
# Payment Mock Service
# ===========================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: payment-mock
  namespace: backend
spec:
  replicas: 1
  selector:
    matchLabels:
      app: payment-mock
  template:
    metadata:
      labels:
        app: payment-mock
    spec:
      containers:
      - name: payment-mock
        image: mbepplerp/payment-mock:latest
        imagePullPolicy: Always
        securityContext:
          runAsNonRoot: false
        ports:
        - containerPort: 5001
        resources:
          requests:
            memory: "32Mi"
            cpu: "25m"
          limits:
            memory: "64Mi"
            cpu: "50m"
---
apiVersion: v1
kind: Service
metadata:
  name: payment-mock
  namespace: backend
spec:
  type: ClusterIP
  selector:
    app: payment-mock
  ports:
    - port: 5001
      targetPort: 5001
---
# ===========================
# Register Service
# ===========================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: register
  namespace: backend
spec:
  replicas: 1
  selector:
    matchLabels:
      app: register
  template:
    metadata:
      labels:
        app: register
    spec:
      containers:
      - name: register
        image: mbepplerp/register:latest
        imagePullPolicy: Always
        securityContext:
          runAsNonRoot: false
        ports:
        - containerPort: 3001
        envFrom:
        - secretRef:
            name: auth-env
        resources:
          requests:
            memory: "32Mi"
            cpu: "25m"
          limits:
            memory: "64Mi"
            cpu: "50m"
---
apiVersion: v1
kind: Service
metadata:
  name: register
  namespace: backend
spec:
  type: ClusterIP
  selector:
    app: register
  ports:
    - port: 3001
      targetPort: 3001
---
# ===========================
# Login Service
# ===========================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: login
  namespace: backend
spec:
  replicas: 1
  selector:
    matchLabels:
      app: login
  template:
    metadata:
      labels:
        app: login
    spec:
      containers:
      - name: login
        image: mbepplerp/login:latest
        imagePullPolicy: Always
        securityContext:
          runAsNonRoot: false
        ports:
        - containerPort: 3002
        envFrom:
        - secretRef:
            name: auth-env
        resources:
          requests:
            memory: "32Mi"
            cpu: "25m"
          limits:
            memory: "64Mi"
            cpu: "50m"
---
apiVersion: v1
kind: Service
metadata:
  name: login
  namespace: backend
spec:
  type: ClusterIP
  selector:
    app: login
  ports:
    - port: 3002
      targetPort: 3002
---
# ===========================
# Forgot Password Service
# ===========================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: forgot-password
  namespace: backend
spec:
  replicas: 1
  selector:
    matchLabels:
      app: forgot-password
  template:
    metadata:
      labels:
        app: forgot-password
    spec:
      containers:
      - name: forgot-password
        image: mbepplerp/forgot-password:latest
        imagePullPolicy: Always
        securityContext:
          runAsNonRoot: false
        ports:
        - containerPort: 3004
        envFrom:
        - secretRef:
            name: auth-env
        resources:
          requests:
            memory: "32Mi"
            cpu: "25m"
          limits:
            memory: "64Mi"
            cpu: "50m"
---
apiVersion: v1
kind: Service
metadata:
  name: forgot-password
  namespace: backend
spec:
  type: ClusterIP
  selector:
    app: forgot-password
  ports:
    - port: 3004
      targetPort: 3004
---
# ===========================
# Delete User Service
# ===========================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: delete-user
  namespace: backend
spec:
  replicas: 1
  selector:
    matchLabels:
      app: delete-user
  template:
    metadata:
      labels:
        app: delete-user
    spec:
      containers:
      - name: delete-user
        image: mbepplerp/delete-user:latest
        imagePullPolicy: Always
        securityContext:
          runAsNonRoot: false
        ports:
        - containerPort: 3003
        envFrom:
        - secretRef:
            name: auth-env
        resources:
          requests:
            memory: "32Mi"
            cpu: "25m"
          limits:
            memory: "64Mi"
            cpu: "50m"
---
apiVersion: v1
kind: Service
metadata:
  name: delete-user
  namespace: backend
spec:
  type: ClusterIP
  selector:
    app: delete-user
  ports:
    - port: 3003
      targetPort: 3003
---
# ===========================
# Cart Create Service
# ===========================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: cart-create
  namespace: backend
spec:
  replicas: 1
  selector:
    matchLabels:
      app: cart-create
  template:
    metadata:
      labels:
        app: cart-create
    spec:
      containers:
      - name: cart-create
        image: mbepplerp/cart-create:latest
        imagePullPolicy: Always
        securityContext:
          runAsNonRoot: false
        ports:
        - containerPort: 4002
        envFrom:
        - secretRef:
            name: cart-env
        resources:
          requests:
            memory: "32Mi"
            cpu: "25m"
          limits:
            memory: "64Mi"
            cpu: "50m"
---
apiVersion: v1
kind: Service
metadata:
  name: cart-create
  namespace: backend
spec:
  type: ClusterIP
  selector:
    app: cart-create
  ports:
    - port: 4002
      targetPort: 4002
---
# ===========================
# Cart List Service
# ===========================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: cart-list
  namespace: backend
spec:
  replicas: 1
  selector:
    matchLabels:
      app: cart-list
  template:
    metadata:
      labels:
        app: cart-list
    spec:
      containers:
      - name: cart-list
        image: mbepplerp/cart-list:latest
        imagePullPolicy: Always
        securityContext:
          runAsNonRoot: false
        ports:
        - containerPort: 4001
        envFrom:
        - secretRef:
            name: cart-env
        resources:
          requests:
            memory: "32Mi"
            cpu: "25m"
          limits:
            memory: "64Mi"
            cpu: "50m"
---
apiVersion: v1
kind: Service
metadata:
  name: cart-list
  namespace: backend
spec:
  type: ClusterIP
  selector:
    app: cart-list
  ports:
    - port: 4001
      targetPort: 4001
---
# ===========================
# Cart Update Service
# ===========================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: cart-update
  namespace: backend
spec:
  replicas: 1
  selector:
    matchLabels:
      app: cart-update
  template:
    metadata:
      labels:
        app: cart-update
    spec:
      containers:
      - name: cart-update
        image: mbepplerp/cart-update:latest
        imagePullPolicy: Always
        securityContext:
          runAsNonRoot: false
        ports:
        - containerPort: 4003
        envFrom:
        - secretRef:
            name: cart-env
        resources:
          requests:
            memory: "32Mi"
            cpu: "25m"
          limits:
            memory: "64Mi"
            cpu: "50m"
---
apiVersion: v1
kind: Service
metadata:
  name: cart-update
  namespace: backend
spec:
  type: ClusterIP
  selector:
    app: cart-update
  ports:
    - port: 4003
      targetPort: 4003
---
# ===========================
# Cart Delete Service
# ===========================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: cart-delete
  namespace: backend
spec:
  replicas: 1
  selector:
    matchLabels:
      app: cart-delete
  template:
    metadata:
      labels:
        app: cart-delete
    spec:
      containers:
      - name: cart-delete
        image: mbepplerp/cart-delete:latest
        imagePullPolicy: Always
        securityContext:
          runAsNonRoot: false
        ports:
        - containerPort: 4004
        envFrom:
        - secretRef:
            name: cart-env
        resources:
          requests:
            memory: "32Mi"
            cpu: "25m"
          limits:
            memory: "64Mi"
            cpu: "50m"
---
apiVersion: v1
kind: Service
metadata:
  name: cart-delete
  namespace: backend
spec:
  type: ClusterIP
  selector:
    app: cart-delete
  ports:
    - port: 4004
      targetPort: 4004
---
# ===========================
# Ticket Create Service
# ===========================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ticket-create
  namespace: backend
spec:
  replicas: 1
  selector:
    matchLabels:
      app: ticket-create
  template:
    metadata:
      labels:
        app: ticket-create
    spec:
      containers:
      - name: ticket-create
        image: mbepplerp/ticket-create:latest
        imagePullPolicy: Always
        securityContext:
          runAsNonRoot: false
        ports:
        - containerPort: 5002
        envFrom:
        - secretRef:
            name: ticket-env
        resources:
          requests:
            memory: "128Mi"
            cpu: "50m"
          limits:
            memory: "256Mi"
            cpu: "100m"
---
apiVersion: v1
kind: Service
metadata:
  name: ticket-create
  namespace: backend
spec:
  type: ClusterIP
  selector:
    app: ticket-create
  ports:
    - port: 5002
      targetPort: 5002
---
# ===========================
# Ticket List Service
# ===========================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ticket-list
  namespace: backend
spec:
  replicas: 1
  selector:
    matchLabels:
      app: ticket-list
  template:
    metadata:
      labels:
        app: ticket-list
    spec:
      containers:
      - name: ticket-list
        image: mbepplerp/ticket-list:latest
        imagePullPolicy: Always
        securityContext:
          runAsNonRoot: false
        ports:
        - containerPort: 5001
        envFrom:
        - secretRef:
            name: ticket-env
        resources:
          requests:
            memory: "128Mi"
            cpu: "50m"
          limits:
            memory: "256Mi"
            cpu: "100m"
---
apiVersion: v1
kind: Service
metadata:
  name: ticket-list
  namespace: backend
spec:
  type: ClusterIP
  selector:
    app: ticket-list
  ports:
    - port: 5001
      targetPort: 5001
---
# ===========================
# Ticket Update Service
# ===========================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ticket-update
  namespace: backend
spec:
  replicas: 1
  selector:
    matchLabels:
      app: ticket-update
  template:
    metadata:
      labels:
        app: ticket-update
    spec:
      containers:
      - name: ticket-update
        image: mbepplerp/ticket-update:latest
        imagePullPolicy: Always
        securityContext:
          runAsNonRoot: false
        ports:
        - containerPort: 5003
        envFrom:
        - secretRef:
            name: ticket-env
        resources:
          requests:
            memory: "128Mi"
            cpu: "50m"
          limits:
            memory: "256Mi"
            cpu: "100m"
---
apiVersion: v1
kind: Service
metadata:
  name: ticket-update
  namespace: backend
spec:
  type: ClusterIP
  selector:
    app: ticket-update
  ports:
    - port: 5003
      targetPort: 5003
---
# ===========================
# Ticket Delete Service
# ===========================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ticket-delete
  namespace: backend
spec:
  replicas: 1
  selector:
    matchLabels:
      app: ticket-delete
  template:
    metadata:
      labels:
        app: ticket-delete
    spec:
      containers:
      - name: ticket-delete
        image: mbepplerp/ticket-delete:latest
        imagePullPolicy: Always
        securityContext:
          runAsNonRoot: false
        ports:
        - containerPort: 5004
        envFrom:
        - secretRef:
            name: ticket-env
        resources:
          requests:
            memory: "128Mi"
            cpu: "50m"
          limits:
            memory: "256Mi"
            cpu: "100m"
---
apiVersion: v1
kind: Service
metadata:
  name: ticket-delete
  namespace: backend
spec:
  type: ClusterIP
  selector:
    app: ticket-delete
  ports:
    - port: 5004
      targetPort: 5004
---
# ===========================
# Frontend ConfigMap
# ===========================
apiVersion: v1
kind: ConfigMap
metadata:
  name: frontend-config
  namespace: backend
data:
  apiUrl: "__API_URL__"
---
# ===========================
# Frontend Deploy Job
# ===========================
apiVersion: batch/v1
kind: Job
metadata:
  name: frontend-deploy
  namespace: backend
spec:
  backoffLimit: 3
  template:
    metadata:
      labels:
        app: frontend-deploy
    spec:
      restartPolicy: Never
      hostNetwork: true
      initContainers:
      - name: copy-files
        image: mbepplerp/frontend:latest
        command: ['sh', '-c', 'cp -r /build/* /shared/']
        volumeMounts:
        - name: shared-data
          mountPath: /shared
      containers:
      - name: prepare-and-upload
        image: alpine:latest
        command:
        - sh
        - -c
        - |
          set -e

          echo "=== Iniciando deploy do frontend para S3 ==="

          # Verificar se arquivos existem em /shared (copiados do initContainer)
          if [ -d "/shared" ] && [ "$(ls -A /shared)" ]; then
            echo "✓ Arquivos de build encontrados em /shared"
            BUILD_DIR="/shared"
          else
            echo "✗ ERRO: Diretório /shared vazio ou não encontrado!"
            exit 1
          fi

          # Validar variáveis de ambiente
          if [ -z "${API_URL}" ]; then
            echo "✗ ERRO: Variável API_URL não está definida!"
            exit 1
          fi

          if [ -z "${BUCKET_NAME}" ]; then
            echo "✗ ERRO: Variável BUCKET_NAME não está definida!"
            exit 1
          fi

          echo "✓ API_URL: ${API_URL}"
          echo "✓ BUCKET_NAME: ${BUCKET_NAME}"

          # Criar arquivo env-config.js com a URL da API
          echo "=== Criando env-config.js ==="
          echo "window.ENV = { API_URL: '$API_URL' };" > $BUILD_DIR/env-config.js

          if [ -f "$BUILD_DIR/env-config.js" ]; then
            echo "✓ Arquivo env-config.js criado com sucesso"
            cat $BUILD_DIR/env-config.js
          else
            echo "✗ ERRO: Falha ao criar env-config.js"
            exit 1
          fi

          # Instalar AWS CLI v1 via pip (mais compatível com Alpine)
          echo "=== Instalando AWS CLI ==="
          apk add --no-cache python3 py3-pip
          pip3 install --no-cache-dir awscli --break-system-packages

          # Verificar instalação
          if ! command -v aws &> /dev/null; then
            echo "✗ ERRO: AWS CLI não foi instalado corretamente"
            exit 1
          fi

          echo "✓ AWS CLI instalado: $(aws --version)"

          # Não verificamos credenciais pois hostNetwork dá acesso direto ao metadata
          echo "=== Usando IAM Role da EC2 via hostNetwork ==="

          # Fazer upload para S3
          echo "=== Iniciando upload para S3 ==="
          echo "Bucket: s3://${BUCKET_NAME}/"

          if aws s3 sync $BUILD_DIR s3://${BUCKET_NAME}/ --delete --exclude "*.map"; then
            echo "✓ Upload concluído com sucesso!"

            # Listar arquivos enviados
            echo ""
            echo "=== Arquivos no bucket S3 ==="
            aws s3 ls s3://${BUCKET_NAME}/ --recursive | head -20

            echo ""
            echo "════════════════════════════════════════"
            echo "  DEPLOY DO FRONTEND CONCLUÍDO!"
            echo "════════════════════════════════════════"
            echo "Bucket: s3://${BUCKET_NAME}/"
            echo "API URL configurada: ${API_URL}"
            echo "════════════════════════════════════════"
          else
            echo "✗ ERRO: Falha ao fazer upload para S3"
            exit 1
          fi
        env:
        - name: API_URL
          valueFrom:
            configMapKeyRef:
              name: frontend-config
              key: apiUrl
        - name: BUCKET_NAME
          value: "__BUCKET_NAME__"
        volumeMounts:
        - name: shared-data
          mountPath: /shared
        resources:
          requests:
            memory: "128Mi"
            cpu: "100m"
          limits:
            memory: "256Mi"
            cpu: "200m"
      volumes:
      - name: shared-data
        emptyDir: {}

EOFMANIFEST

    # Substituir placeholders pelas variáveis reais
    sed -i.tmp "s|__API_URL__|${API_URL}|g" /tmp/k8s-deployment.yaml
    sed -i.tmp "s|__BUCKET_NAME__|${BUCKET_NAME}|g" /tmp/k8s-deployment.yaml
    sed -i.tmp "s|__S3_WEBSITE_URL__|${S3_WEBSITE_URL}|g" /tmp/k8s-deployment.yaml
    rm -f /tmp/k8s-deployment.yaml.tmp

    local end_time=$(get_timestamp)
    local duration=$((end_time - start_time))
    print_timing $duration "Criação do manifesto"
    print_info "Manifesto criado em /tmp/k8s-deployment.yaml"
}

# ==========================
# DEPLOY NO KUBERNETES
# ==========================
deploy_to_k8s() {
    print_header "FAZENDO DEPLOY NO KUBERNETES"
    local start_time=$(get_timestamp)

    print_step "Aplicando manifesto..."
    if kubectl apply -f /tmp/k8s-deployment.yaml; then
        print_info "Manifesto aplicado com sucesso"
    else
        print_error "Falha ao aplicar manifesto"
        return 1
    fi

    local end_time=$(get_timestamp)
    local duration=$((end_time - start_time))
    print_timing $duration "Deploy no Kubernetes"
}

# ==========================
# VERIFICAR STATUS DOS PODS
# ==========================
check_pods_status() {
    print_header "VERIFICANDO STATUS DOS PODS"

    local namespace="backend"

    print_warning "IMPORTANTE: Os pods só iniciarão quando os Workers se conectarem!"
    print_step "Status atual dos deployments:"
    kubectl get deployments -n $namespace 2>/dev/null || print_info "Deployments criados, aguardando workers..."

    print_step "Status atual dos pods:"
    kubectl get pods -n $namespace 2>/dev/null || print_info "Nenhum pod rodando (esperado sem workers)"

    print_info "Os pods ficarão em 'Pending' até que workers se conectem ao cluster"
}

# ==========================
# PUBLICAR COMANDO DE JOIN NO SSM
# ==========================
publish_join_command() {
    print_header "PUBLICANDO COMANDO DE JOIN NO AWS SSM"

    print_step "Gerando comando de join para workers..."

    # Aguardar API server estar totalmente pronto
    sleep 5

    # Usar kubeconfig correto para evitar erro de certificado
    export KUBECONFIG=/etc/kubernetes/admin.conf
    local join_command=$(sudo -E kubeadm token create --print-join-command 2>&1)

    # Verificar se houve erro
    if [ $? -ne 0 ]; then
        print_warning "Tentativa inicial falhou, aguardando API server..."
        sleep 10
        join_command=$(sudo -E kubeadm token create --print-join-command 2>&1)
    fi

    # Verificar se o comando começa com "kubeadm join" (indica sucesso)
    if [[ "$join_command" =~ ^kubeadm\ join ]]; then
        print_success

        echo -e "${GREEN}╔════════════════════════════════════════════════════════════════╗${NC}"
        echo -e "${GREEN}║  MASTER NODE ESTÁ PRONTO E APLICAÇÕES DEPLOYADAS!             ║${NC}"
        echo -e "${GREEN}╚════════════════════════════════════════════════════════════════╝${NC}\n"

        # Salvar localmente como backup
        echo "sudo $join_command" | sudo tee /tmp/kubeadm-join-command.sh > /dev/null
        sudo chmod +x /tmp/kubeadm-join-command.sh
        print_info "Comando salvo localmente em: /tmp/kubeadm-join-command.sh"

        # Publicar no AWS SSM Parameter Store
        print_step "Publicando comando no AWS SSM Parameter Store..."

        local ssm_param_name="/kubernetes/cluster/join-command"
        local region=$(curl -s --max-time 2 http://169.254.169.254/latest/meta-data/placement/region 2>/dev/null)

        if [ -z "$region" ]; then
            region="us-east-1"
            print_warning "Região não detectada, usando default: $region"
        fi

        # Tentar publicar no SSM
        if aws ssm put-parameter \
            --name "$ssm_param_name" \
            --value "sudo $join_command" \
            --type "String" \
            --overwrite \
            --region "$region" \
            --description "Kubeadm join command for worker nodes" 2>/dev/null; then

            print_info "✓ Comando publicado com sucesso no SSM: $ssm_param_name"
            echo -e "${YELLOW}Workers irão buscar automaticamente este comando do SSM${NC}"
        else
            print_warning "Não foi possível publicar no SSM (AWS CLI pode não estar configurado)"
            print_warning "Workers não conseguirão se conectar automaticamente"
            echo ""
            echo "Para conectar workers manualmente, use:"
            echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
            echo -e "${GREEN}sudo $join_command${NC}"
            echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
        fi

        echo ""
        local public_ip=$(curl -s --max-time 2 http://169.254.169.254/latest/meta-data/public-ipv4 2>/dev/null)
        if [ -z "$public_ip" ]; then
            public_ip=$(curl -s --max-time 2 https://checkip.amazonaws.com 2>/dev/null | tr -d '\n')
        fi

        if [ -n "$public_ip" ]; then
            echo "════════════════════════════════════════════════════════"
            echo "IP Público do Master:  $public_ip"
            echo "IP Privado do Master:  $(get_machine_ip)"
            echo "════════════════════════════════════════════════════════"
            echo ""
        fi

        echo "PRÓXIMOS PASSOS:"
        echo ""
        echo "1. Workers com o deploy-worker.sh no userdata irão:"
        echo "   - Aguardar o comando aparecer no SSM"
        echo "   - Conectar automaticamente ao cluster"
        echo ""
        echo "2. Verifique nodes conectados:"
        echo "   kubectl get nodes"
        echo ""
        echo "3. Verifique pods deployados nos workers:"
        echo "   kubectl get pods -n backend -o wide"
        echo ""
        echo "4. Acesse a aplicação via NodePort:"
        echo "   curl http://<IP-DO-WORKER>:30080/health"
        echo ""

    else
        print_error "Falha ao gerar comando de join"
        print_warning "Output recebido: $join_command"
        echo ""
        echo "Tente executar manualmente no master:"
        echo "  sudo kubeadm token create --print-join-command"
        echo ""
        echo "Se o erro persistir, verifique:"
        echo "  - API server está rodando: kubectl get nodes"
        echo "  - Certificados estão válidos: ls -la /etc/kubernetes/pki/"
        return 1
    fi
}

# ==========================
# VERIFICAÇÃO FINAL
# ==========================
final_verification() {
    print_header "VERIFICAÇÃO FINAL"
    local start_time=$(get_timestamp)

    # Garantir que estamos usando o kubeconfig correto
    export KUBECONFIG=$HOME/.kube/config

    print_step "Status do cluster:"
    kubectl get nodes -o wide

    print_step "Componentes do control plane:"
    kubectl get pods -n kube-system | grep -E "(etcd|kube-apiserver|kube-controller|kube-scheduler)"

    print_step "Recursos criados no namespace backend:"
    kubectl get all -n backend

    print_step "Verificando DNS (CoreDNS):"
    kubectl get pods -n kube-system -l k8s-app=kube-dns

    if ! kubectl get service kube-dns -n kube-system >/dev/null 2>&1; then
        print_warning "Serviço kube-dns não encontrado! DNS pode não funcionar."
        print_warning "Tentando instalar CoreDNS manualmente..."

        # Tentar aplicar CoreDNS manualmente se não existir
        kubectl apply -f https://raw.githubusercontent.com/coredns/deployment/master/kubernetes/coredns.yaml.sed || true
    else
        print_info "Serviço DNS configurado corretamente"
    fi

    local end_time=$(get_timestamp)
    local duration=$((end_time - start_time))
    print_timing $duration "Verificação final"

    print_success

    echo -e "${GREEN}MASTER NODE CONFIGURADO COM SUCESSO!${NC}"
    echo ""
    print_info "Control plane está pronto e aplicações foram deployadas"
    print_warning "Pods ficarão em 'Pending' até que workers se conectem ao cluster"
}

# ==========================
# FUNÇÃO PRINCIPAL
# ==========================
main() {
    print_header "INICIANDO CONFIGURAÇÃO COMPLETA DO MASTER NODE"
    local script_start_time=$(get_timestamp)

    # Validar parâmetros
    if [ -n "$API_URL" ] && [ -n "$BUCKET_NAME" ]; then
        print_info "Parâmetros do Frontend detectados:"
        print_info "  API_URL: $API_URL"
        print_info "  BUCKET_NAME: $BUCKET_NAME"
        echo ""
        print_info "O Job usará a IAM Role da EC2 para acessar o S3"
        echo ""
    elif [ -n "$API_URL" ] || [ -n "$BUCKET_NAME" ]; then
        print_error "ERRO: Ambos API_URL e BUCKET_NAME devem ser fornecidos!"
        echo ""
        echo "Uso: $0 [API_URL] [BUCKET_NAME]"
        echo ""
        echo "Exemplos:"
        echo "  $0 http://10.0.1.100:30080 frontend-flowgroup-2c25d950"
        echo "  $0 http://api.exemplo.com my-frontend-bucket"
        echo ""
        echo "Se não fornecer os parâmetros, apenas o backend será deployado."
        exit 1
    else
        print_warning "Parâmetros do Frontend não fornecidos"
        print_warning "Apenas o backend será deployado"
        echo ""
        echo "Para incluir o frontend, execute:"
        echo "  $0 <API_URL> <BUCKET_NAME>"
        echo ""
    fi

    echo "Este script irá:"
    echo "  1. Atualizar o sistema"
    echo "  2. Instalar Docker"
    echo "  3. Preparar sistema para Kubernetes"
    echo "  4. Instalar containerd"
    echo "  5. Instalar Kubernetes (kubeadm, kubelet, kubectl)"
    echo "  6. Inicializar Control Plane com Calico CNI"
    echo "  7. Criar manifestos das aplicações (backend + frontend)"
    echo "  8. Fazer deploy das aplicações (pods aguardarão workers)"
    echo "  9. Exibir comando de join para workers"
    echo ""
    print_info "Iniciando configuração automaticamente...\n"

    # Executar todas as etapas
    update_system
    install_docker
    prepare_system_for_k8s
    install_containerd
    install_kubernetes
    init_control_plane
    create_k8s_manifest
    deploy_to_k8s
    check_pods_status
    publish_join_command
    final_verification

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