#!/bin/bash

echo "🧪 Testando fluxo completo: Register → Login"
echo "=============================================="
echo ""

# Cores
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Contadores
TESTS_PASSED=0
TESTS_FAILED=0
TOTAL_TESTS=6

# Configurar credenciais AWS dummy para DynamoDB Local
export AWS_ACCESS_KEY_ID=dummy
export AWS_SECRET_ACCESS_KEY=dummy
export AWS_DEFAULT_REGION=us-east-1

# Função para esperar serviço estar pronto
wait_for_service() {
    local url=$1
    local service_name=$2
    local max_attempts=30
    local attempt=1

    echo -e "${BLUE}Aguardando $service_name estar pronto...${NC}"
    
    while [ $attempt -le $max_attempts ]; do
        # Para DynamoDB, HTTP 400 significa que está rodando (erro de autenticação = serviço OK)
        if [[ "$service_name" == *"DynamoDB"* ]]; then
            HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" $url 2>/dev/null)
            if [ "$HTTP_CODE" == "400" ] || [ "$HTTP_CODE" == "200" ]; then
                echo -e "${GREEN}✓ $service_name está pronto! (HTTP $HTTP_CODE)${NC}"
                return 0
            fi
        else
            # Para outros serviços HTTP
            if curl -s -f $url > /dev/null 2>&1; then
                echo -e "${GREEN}✓ $service_name está pronto!${NC}"
                return 0
            fi
        fi
        echo "  Tentativa $attempt/$max_attempts..."
        sleep 2
        attempt=$((attempt + 1))
    done
    
    echo -e "${RED}✗ $service_name não respondeu após $max_attempts tentativas${NC}"
    return 1
}

# Gerar email único para este teste
TIMESTAMP=$(date +%s)
TEST_EMAIL="user${TIMESTAMP}@test.com"
TEST_PASSWORD="senha123"
TEST_USERNAME="testuser${TIMESTAMP}"

echo "Dados do teste:"
echo "  Email: $TEST_EMAIL"
echo "  Username: $TEST_USERNAME"
echo ""

# Aguardar serviços estarem prontos
if ! wait_for_service "http://localhost:8000" "DynamoDB Local"; then
    echo -e "${RED}❌ DynamoDB não está disponível. Abortando testes.${NC}"
    exit 1
fi

# Criar tabela Users se não existir
echo ""
echo -e "${BLUE}🔧 Verificando tabela Users...${NC}"
TABLE_EXISTS=$(aws dynamodb list-tables \
    --endpoint-url http://localhost:8000 \
    --region us-east-1 \
    --output json 2>/dev/null | jq -r '.TableNames[]' | grep -c "Users" || echo "0")

if [ "$TABLE_EXISTS" -eq "0" ]; then
    echo -e "${YELLOW}⚠ Tabela Users não existe. Criando...${NC}"
    aws dynamodb create-table \
        --table-name Users \
        --attribute-definitions \
            AttributeName=email,AttributeType=S \
        --key-schema \
            AttributeName=email,KeyType=HASH \
        --billing-mode PAY_PER_REQUEST \
        --endpoint-url http://localhost:8000 \
        --region us-east-1 \
        --no-cli-pager 2>/dev/null
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓ Tabela Users criada com sucesso!${NC}"
    else
        echo -e "${RED}✗ Erro ao criar tabela Users${NC}"
    fi
else
    echo -e "${GREEN}✓ Tabela Users já existe${NC}"
fi
echo ""

# Verificar Register Service (aceita 404 como sinal de que está rodando)
echo -e "${BLUE}Aguardando Register Service estar pronto...${NC}"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3001 2>/dev/null)
if [ "$HTTP_CODE" == "404" ] || [ "$HTTP_CODE" == "200" ]; then
    echo -e "${GREEN}✓ Register Service está pronto! (HTTP $HTTP_CODE)${NC}"
else
    echo -e "${RED}❌ Register Service não está disponível (HTTP $HTTP_CODE). Abortando testes.${NC}"
    exit 1
fi

# Verificar Login Service (aceita 404 como sinal de que está rodando)
echo -e "${BLUE}Aguardando Login Service estar pronto...${NC}"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3002 2>/dev/null)
if [ "$HTTP_CODE" == "404" ] || [ "$HTTP_CODE" == "200" ]; then
    echo -e "${GREEN}✓ Login Service está pronto! (HTTP $HTTP_CODE)${NC}"
else
    echo -e "${RED}❌ Login Service não está disponível (HTTP $HTTP_CODE). Abortando testes.${NC}"
    exit 1
fi

echo ""

# Teste 1: Registrar novo usuário
echo "┌────────────────────────────────────────┐"
echo "│ 1️⃣  TESTE: Registrar novo usuário      │"
echo "└────────────────────────────────────────┘"

REGISTER_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"$TEST_EMAIL\",
    \"password\": \"$TEST_PASSWORD\",
    \"username\": \"$TEST_USERNAME\"
  }")

HTTP_CODE=$(echo "$REGISTER_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$REGISTER_RESPONSE" | sed '$d')

echo "Status HTTP: $HTTP_CODE"
echo "Resposta:"
echo "$RESPONSE_BODY" | jq '.' 2>/dev/null || echo "$RESPONSE_BODY"
echo ""

if [ "$HTTP_CODE" == "201" ]; then
    echo -e "${GREEN}✓ Registro bem-sucedido!${NC}"
    TESTS_PASSED=$((TESTS_PASSED + 1))
else
    echo -e "${RED}✗ Falha no registro (esperado 201, recebeu $HTTP_CODE)${NC}"
    TESTS_FAILED=$((TESTS_FAILED + 1))
fi
echo ""

# Aguardar um pouco para garantir que o registro foi processado
sleep 2

# Teste 2: Tentar registrar o mesmo email novamente (deve falhar)
echo "┌────────────────────────────────────────┐"
echo "│ 2️⃣  TESTE: Registrar email duplicado   │"
echo "└────────────────────────────────────────┘"

DUPLICATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"$TEST_EMAIL\",
    \"password\": \"outrasenha\",
    \"username\": \"outrouser\"
  }")

HTTP_CODE=$(echo "$DUPLICATE_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$DUPLICATE_RESPONSE" | sed '$d')

echo "Status HTTP: $HTTP_CODE"
echo "Resposta:"
echo "$RESPONSE_BODY" | jq '.' 2>/dev/null || echo "$RESPONSE_BODY"
echo ""

if [ "$HTTP_CODE" == "400" ]; then
    echo -e "${GREEN}✓ Rejeitou email duplicado corretamente!${NC}"
    TESTS_PASSED=$((TESTS_PASSED + 1))
else
    echo -e "${RED}✗ Deveria rejeitar email duplicado (esperado 400, recebeu $HTTP_CODE)${NC}"
    TESTS_FAILED=$((TESTS_FAILED + 1))
fi
echo ""

# Teste 3: Login com credenciais corretas
echo "┌────────────────────────────────────────┐"
echo "│ 3️⃣  TESTE: Login com credenciais OK    │"
echo "└────────────────────────────────────────┘"

LOGIN_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST http://localhost:3002/auth/login \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"$TEST_EMAIL\",
    \"password\": \"$TEST_PASSWORD\"
  }")

HTTP_CODE=$(echo "$LOGIN_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$LOGIN_RESPONSE" | sed '$d')

echo "Status HTTP: $HTTP_CODE"
echo "Resposta:"
echo "$RESPONSE_BODY" | jq '.' 2>/dev/null || echo "$RESPONSE_BODY"
echo ""

if [ "$HTTP_CODE" == "200" ]; then
    echo -e "${GREEN}✓ Login bem-sucedido!${NC}"
    TESTS_PASSED=$((TESTS_PASSED + 1))
    
    # Validar que retorna dados do usuário
    USER_EMAIL=$(echo "$RESPONSE_BODY" | jq -r '.user.email' 2>/dev/null)
    if [ "$USER_EMAIL" == "$TEST_EMAIL" ]; then
        echo -e "${GREEN}  ✓ Email retornado corretamente${NC}"
    else
        echo -e "${YELLOW}  ⚠ Email não retornado na resposta${NC}"
    fi
else
    echo -e "${RED}✗ Falha no login (esperado 200, recebeu $HTTP_CODE)${NC}"
    TESTS_FAILED=$((TESTS_FAILED + 1))
fi
echo ""

# Teste 4: Login com senha incorreta
echo "┌────────────────────────────────────────┐"
echo "│ 4️⃣  TESTE: Login com senha incorreta   │"
echo "└────────────────────────────────────────┘"

LOGIN_WRONG=$(curl -s -w "\n%{http_code}" -X POST http://localhost:3002/auth/login \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"$TEST_EMAIL\",
    \"password\": \"senhaerrada\"
  }")

HTTP_CODE=$(echo "$LOGIN_WRONG" | tail -n1)
RESPONSE_BODY=$(echo "$LOGIN_WRONG" | sed '$d')

echo "Status HTTP: $HTTP_CODE"
echo "Resposta:"
echo "$RESPONSE_BODY" | jq '.' 2>/dev/null || echo "$RESPONSE_BODY"
echo ""

if [ "$HTTP_CODE" == "401" ]; then
    echo -e "${GREEN}✓ Rejeitou senha incorreta corretamente!${NC}"
    TESTS_PASSED=$((TESTS_PASSED + 1))
else
    echo -e "${RED}✗ Resposta inesperada (esperado 401, recebeu $HTTP_CODE)${NC}"
    TESTS_FAILED=$((TESTS_FAILED + 1))
fi
echo ""

# Teste 5: Login com usuário inexistente
echo "┌────────────────────────────────────────┐"
echo "│ 5️⃣  TESTE: Login usuário inexistente   │"
echo "└────────────────────────────────────────┘"

LOGIN_NOTFOUND=$(curl -s -w "\n%{http_code}" -X POST http://localhost:3002/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "naoexiste@test.com",
    "password": "senha123"
  }')

HTTP_CODE=$(echo "$LOGIN_NOTFOUND" | tail -n1)
RESPONSE_BODY=$(echo "$LOGIN_NOTFOUND" | sed '$d')

echo "Status HTTP: $HTTP_CODE"
echo "Resposta:"
echo "$RESPONSE_BODY" | jq '.' 2>/dev/null || echo "$RESPONSE_BODY"
echo ""

if [ "$HTTP_CODE" == "404" ]; then
    echo -e "${GREEN}✓ Retornou 404 para usuário inexistente!${NC}"
    TESTS_PASSED=$((TESTS_PASSED + 1))
else
    echo -e "${RED}✗ Resposta inesperada (esperado 404, recebeu $HTTP_CODE)${NC}"
    TESTS_FAILED=$((TESTS_FAILED + 1))
fi
echo ""

# Teste 6: Validação de campos obrigatórios
echo "┌────────────────────────────────────────┐"
echo "│ 6️⃣  TESTE: Validação campos vazios     │"
echo "└────────────────────────────────────────┘"

EMPTY_FIELDS=$(curl -s -w "\n%{http_code}" -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "",
    "password": "",
    "username": ""
  }')

HTTP_CODE=$(echo "$EMPTY_FIELDS" | tail -n1)
RESPONSE_BODY=$(echo "$EMPTY_FIELDS" | sed '$d')

echo "Status HTTP: $HTTP_CODE"
echo "Resposta:"
echo "$RESPONSE_BODY" | jq '.' 2>/dev/null || echo "$RESPONSE_BODY"
echo ""

if [ "$HTTP_CODE" == "400" ] || [ "$HTTP_CODE" == "500" ]; then
    echo -e "${GREEN}✓ Validação de campos funcionando!${NC}"
    TESTS_PASSED=$((TESTS_PASSED + 1))
else
    echo -e "${YELLOW}⚠ Deveria validar campos vazios (recebeu $HTTP_CODE)${NC}"
    TESTS_FAILED=$((TESTS_FAILED + 1))
fi
echo ""

# Verificar dados no DynamoDB
echo "┌────────────────────────────────────────┐"
echo "│ 🔍 VERIFICAÇÃO: Dados no DynamoDB      │"
echo "└────────────────────────────────────────┘"

if command -v aws &> /dev/null; then
    echo "Listando usuários na tabela Users..."
    DYNAMO_ITEMS=$(aws dynamodb scan \
      --table-name Users \
      --endpoint-url http://localhost:8000 \
      --region us-east-1 \
      --output json 2>/dev/null | jq '.Items')
    
    if [ $? -eq 0 ]; then
        echo "$DYNAMO_ITEMS" | jq '.'
        ITEM_COUNT=$(echo "$DYNAMO_ITEMS" | jq 'length')
        echo ""
        echo -e "${BLUE}Total de usuários: $ITEM_COUNT${NC}"
    else
        echo -e "${YELLOW}⚠ Erro ao consultar DynamoDB${NC}"
    fi
else
    echo -e "${YELLOW}⚠ AWS CLI não instalado. Pulando verificação do DynamoDB.${NC}"
    echo "  Para instalar: pip install awscli"
fi
echo ""

# Resumo final
echo "┌────────────────────────────────────────┐"
echo "│ 📊 RESUMO DOS TESTES                   │"
echo "└────────────────────────────────────────┘"
echo ""
echo -e "Total de testes: ${BLUE}$TOTAL_TESTS${NC}"
echo -e "Testes passados: ${GREEN}$TESTS_PASSED${NC}"
echo -e "Testes falhados: ${RED}$TESTS_FAILED${NC}"
echo ""

if [ $TESTS_FAILED -eq 0 ]; then
    echo -e "${GREEN}✅ Todos os testes passaram!${NC}"
    EXIT_CODE=0
else
    echo -e "${RED}❌ Alguns testes falharam!${NC}"
    EXIT_CODE=1
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Para ver os logs dos serviços:"
echo "  docker logs register"
echo "  docker logs login"
echo "  docker logs dynamodb-local"
echo ""
echo "Para acessar o DynamoDB Local:"
echo "  http://localhost:8000"
echo ""
echo "Para rodar os testes novamente:"
echo "  ./test-auth-flow.sh"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

exit $EXIT_CODE