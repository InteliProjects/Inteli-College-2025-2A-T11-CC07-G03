# **DOCUMENTO DE ESPECIFICAÇÃO DE REQUISITOS DO SISTEMA**

**Projeto:** Plataforma de Alta Escalabilidade e Desempenho para Vendas de Ingressos
 **Empresa Parceira:** Pulse Stage 
 **Data:** Agosto de 2025

---

## **1\. INTRODUÇÃO**

### **1.1 Propósito do Documento**

&nbsp;&nbsp;&nbsp;&nbsp;Este documento define de maneira estruturada os requisitos funcionais e não funcionais para o desenvolvimento de uma nova plataforma de vendas de ingressos para a empresa Pulse Stage. Os requisitos foram obtidos por meio de elicitação com o parceiro e estão alinhados com a norma ISO/IEC 25010:2011 e com as boas práticas descritas por Sommerville (2011).

### **1.2 Escopo do Sistema**

&nbsp;&nbsp;&nbsp;&nbsp;O sistema deve ser capaz de suportar picos de acessos simultâneos durante vendas de grandes eventos, garantindo alta disponibilidade, escalabilidade, segurança e performance. Será desenvolvido com arquitetura de microsserviços, utilizando Docker, Kubernetes e infraestrutura em nuvem.

### **1.3 Definições, Acrônimos e Abreviações**

* **MVP**: Mínimo Produto Viável

* **RF**: Requisito Funcional

* **RNF**: Requisito Não Funcional

* **LGPD**: Lei Geral de Proteção de Dados

* **UX**: User Experience (Experiência do Usuário)

---

## **2\. VISÃO GERAL DO SISTEMA**

### **2.1 Perspectiva do Produto**

&nbsp;&nbsp;&nbsp;&nbsp;A nova plataforma substituirá o sistema legado da Pulse Stage, sendo entregue como uma aplicação web responsiva. A arquitetura de microsserviços visa facilitar a escalabilidade, manutenção e resiliência da solução.

### **2.2 Funções do Produto**

* Permitir visualização de eventos e compra de ingressos

* Realizar autenticação de usuários (opcional)

* Gerenciamento de Histórico

* Controlar estoque de ingressos com bloqueios temporários  
  * tipos de ingresso: meia (variações), inteira, idoso.  
  * setor do ingresso: pista, arquibancada, etc.

* Suportar fila virtual e sistema de reserva

* Emitir comprovantes e ingressos digitais.

* Notificar clientes por email o status de sua compra.

* Dashboard com métricas/logs não funcionais do serviço.

### **2.3 Características dos Usuários**

* Usuários finais (consumidores) com diferentes níveis de alfabetização digital  
  * usuários: logado e deslogado.

* Administradores do sistema, com acesso a relatórios de performance da plataforma.

### **2.4 Restrições**

* Interface responsiva (desktop e mobile) compatível com navegadores modernos

* Conformidade com a LGPD

---

## **3\. ESPECIFICAÇÃO ESTRUTURADA DOS REQUISITOS FUNCIONAIS**

### **RF1 \- Autenticação de Usuário**

&nbsp;&nbsp;&nbsp;&nbsp;O sistema deve permitir o login e cadastro de usuários com validação de dados e autenticação por e-mail (e ou sistema de autenticação terceirizado, como Firebase).

### **RF2 \- Visualização de Eventos**

&nbsp;&nbsp;&nbsp;&nbsp;O sistema deve listar eventos existentes (permitir filtros por localização, data, tipo e preço).

### **RF3 \- Compra de Ingressos**

&nbsp;&nbsp;&nbsp;&nbsp;O sistema deve permitir ao usuário selecionar ingressos por setor, quota (meia, inteira, etc.), efetuar pagamento (API compartilhado na sala) e gerar comprovante digital, enviar ingresso por e-mail.

### **RF4 \- Fila Virtual**

&nbsp;&nbsp;&nbsp;&nbsp;Deve ser implementado um sistema de fila virtual que organize o acesso dos usuários em picos de demanda.

### **RF5 \- Reserva Temporária**

&nbsp;&nbsp;&nbsp;&nbsp;Ingressos selecionados devem ser bloqueados por no máximo 30 minutos para finalização da compra, retornando ao estoque após esse período se não houver pagamento.

### **RF6 \- Notificações**

&nbsp;&nbsp;&nbsp;&nbsp;Usuários devem receber confirmações e notificações por e-mail de status de compra.

## **4\. ESPECIFICAÇÃO TABULAR DOS REQUISITOS FUNCIONAIS**

| Código | Nome | Prioridade | Descrição resumida |
| ----- | ----- | ----- | ----- |
| RF1 | Autenticação | Alta | Autenticação com validação de dados |
| RF2 | Listar eventos | Alta | Exibir eventos e filtros |
| RF3 | Compra de ingressos | Alta | Seleção, pagamento e emissão |
| RF4 | Reserva temporária | Alta | Bloqueio temporário de ingressos |
| RF5 | Fila virtual | Alta | Controle de acesso por ordem de chegada |
| RF6 | Notificações | Média | Confirmações por e-mail e alertas no sistema |

---

## **5\. REQUISITOS NÃO FUNCIONAIS (ISO/IEC 25010\)**

### **RNF1 \- Desempenho (Performance Efficiency)**

**Requisito:** O tempo de resposta para qualquer operação não deve exceder 2 segundos em 95% das requisições de compra picos de acesso.  
 **Plano de Teste:** Simular 50.000 requisições simultâneas e verificar os tempos de resposta gerais.

### **RNF2 \- Confiabilidade (Reliability)**

**Requisito:** O sistema deve apresentar disponibilidade de 99.9%.  
 **Plano de Teste:** Monitorar logs de uptime com ferramenta de observabilidade.

### **RNF3 \- Segurança (Security)**

**Requisito:** Dados sensíveis devem ser armazenados criptografados (ex: AES-256).  
 **Plano de Teste:** Realizar varredura para avaliar vulnerabilidades.

### **RNF4 \- Usabilidade (Usability)**

**Requisito:** A interface deve ser responsiva e acessível para dispositivos móveis.  
 **Plano de Teste:** Testes de responsividade com avaliação com usuários reais.

### **RNF5 \- Compatibilidade (Compatibility)**

**Requisito:** O sistema deve ser compatível com os navegadores Chrome, Firefox, Edge, Safari, etc.  
 **Plano de Teste:** Testar funcionalidade em cada navegador.

### **RNF6 \- Manutenibilidade (Maintainability)**

**Requisito:** Código deve seguir padrões de clean code com cobertura de testes unitários acima de 80%.  
 **Plano de Teste:** Avaliar cobertura com e verificar conformidade.

### **RNF7 \- Portabilidade (Portability)**

**Requisito:** O Sistema deve ser implantável em ambiente cloud (AWS).  
 **Plano de Teste:** Deploy automatizado em diferentes ambientes via scripts CI/CD.

---

## **6\. MODELO DE QUALIDADE ISO 25010 APLICADO AO SISTEMA**

| Característica ISO 25010 | Requisitos Associados |
| ----- | ----- |
| Funcionalidade | RF1-RF6 |
| Eficiência de desempenho | RNF1 |
| Confiabilidade | RNF2 |
| Usabilidade | RNF4 |
| Segurança | RNF3 |
| Compatibilidade | RNF5 |
| Manutenibilidade | RNF6 |
| Portabilidade | RNF7 |

---

## **7\. APÊNDICE**

* Fontes: ISO/IEC 25010:2011; Sommerville, I. (2011). Software Engineering.