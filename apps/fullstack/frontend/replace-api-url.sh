#!/bin/sh

# Substitui o placeholder pela URL real da API
if [ -z "$API_URL" ]; then
  echo "ERRO: Variável API_URL não está definida!"
  exit 1
fi

echo "Substituindo API_URL por: $API_URL"

# Cria o arquivo env-config.js com a URL correta
cat > /build/env-config.js <<EOF
window.ENV = {
  API_URL: '${API_URL}'
};
EOF

echo "Arquivo env-config.js atualizado com sucesso!"
echo "Arquivos prontos em /build para serem copiados para o S3"

# Mantém o container rodando para o initContainer copiar os arquivos
tail -f /dev/null
