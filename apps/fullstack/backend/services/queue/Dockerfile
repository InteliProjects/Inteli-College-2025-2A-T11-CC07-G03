# --- ESTÁGIO 1: Build ---
# Usamos uma imagem completa do Node para ter acesso ao npm e ao compilador TypeScript.
# Nomeamos este estágio como "builder" para poder referenciá-lo mais tarde.
FROM node:18-alpine AS builder

# Define o diretório de trabalho dentro do container
WORKDIR /app

# Copia os arquivos de definição de pacotes
COPY package*.json ./

# Instala TODAS as dependências, incluindo as de desenvolvimento (`typescript`, `ts-node`, etc.)
# necessárias para compilar o projeto.
RUN npm install

# Copia o restante do código-fonte do projeto
COPY . .

# Executa o script de build para compilar TypeScript para JavaScript.
# O resultado será salvo na pasta /app/dist dentro do container.
RUN npm run build


# --- ESTÁGIO 2: Produção ---
# Iniciamos de uma imagem limpa e leve. Isso garante que nenhum artefato de build
# do estágio anterior (como devDependencies) seja incluído na imagem final.
FROM node:18-alpine

WORKDIR /app

# Copia os arquivos de definição de pacotes novamente
COPY package*.json ./

# Instala APENAS as dependências de produção.
# Isso torna a imagem final muito menor e mais segura.
RUN npm install --omit=dev

# Copia o código compilado (a pasta 'dist') do estágio de build ("builder") 
# para a imagem final.
COPY --from=builder /app/dist ./dist

# Expõe a porta que a aplicação vai usar
EXPOSE 5002

# Define o comando para iniciar a aplicação
CMD ["npm", "start"]