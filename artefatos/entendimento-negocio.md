# Entendimento do Negócio

## 1. Matriz de Avaliação de Valor do Oceano Azul

    A Teoria do Oceano Azul propõe que empresas alcancem o crescimento sustentável não através da competição em mercados saturados, mas pela criação de novos espaços de mercado ainda inexplorados. Desenvolvida por W. Chan Kim e Renée Mauborgne no livro *A Estratégia do Oceano Azul* (2005), a abordagem enfatiza a inovação de valor, combinando diferenciação e redução de custos para tornar a concorrência irrelevante. Ao invés de disputar clientes em mercados altamente competitivos, a teoria orienta as organizações a redesenhar fronteiras de mercado e gerar demanda própria, criando ambientes de crescimento mais lucrativos e menos disputados.

### 1.1. Quadro ERRC

**Eliminar**

    - Quedas e travamentos em picos de abertura de vendas (monólito frágil).
    - Overbooking por concorrência de estoque mal gerenciada.
    - Processos manuais para bloqueio/devolução de ingressos não concluídos.
    - Janelas “caóticas” de venda sem fila controlada e sem transparência.

**Reduzir**

    - Latência variável de checkout e páginas críticas.
    - Retrabalho operacional para conciliação e auditoria pós-evento.
    - Superexposição a fraudes/bots.

**Elevar**

    - Disponibilidade em pico: 99,9–99,99%.
    - Escalabilidade horizontal (fila + autoscaling).
    - Integridade de estoque por setor (Meia, Inteira, Idoso, PcD, etc.).
    - Observabilidade de ponta a ponta (rastreamento distribuído).
    - Conformidade LGPD e trilhas de auditoria.
    - UX de fila/checkout clara e responsiva.

**Criar**

    - Orquestrador de estoque (reservas com bloqueio temporário + auto-return).
    - Arquitetura de microsserviços em containers (Kubernetes, multi-tenant).
    - Painel de telemetria em tempo real (vendas/erros/latência/abandono).
    - SDKs/APIs para organizadores (listagem rápida, regras/quotas self-service).
    - Relatórios ESG/GreenOps básicos (custos/energia/pegada de nuvem).

> **Essência do Oceano Azul:** Transformar “performance em pico” em proposta de valor central e exclusiva no segmento médio/pequeno, criando um espaço de mercado novo baseado em picos sem pane, transparência e integridade de estoque.

### 1.2. Matriz de Valor

| Fatores de Valor | PulseStage (Nova) | Plataforma Midsize Típica | Plataforma Enterprise | Checkout Genérico/DIY |
| :--- | :---: | :---: | :---: | :---: |
| Robustez em picos (aberturas) | 5 | 2 | 4 | 1 |
| Latência de checkout | 5 | 3 | 4 | 2 |
| Fila virtual justa/transparente | 5 | 2 | 4 | 1 |
| Proteção contra bots/fraudes | 4 | 2 | 5 | 1 |
| Integridade de estoque (setor/quotas) | 5 | 3 | 5 | 2 |
| Onboarding rápido de eventos | 4 | 3 | 2 | 3 |
| Observabilidade | 5 | 2 | 4 | 1 |
| Conformidade LGPD/auditoria | 5 | 3 | 5 | 2 |
| UX de compra | 4 | 3 | 4 | 2 |
| Transparência de taxas | 4 | 3 | 2 | 4 |
| Ferramentas para organizadores | 4 | 3 | 4 | 2 |
| Suporte/operabilidade em crises | 5 | 2 | 4 | 1 |

## 2. Matriz de Risco

    A gestão de riscos e oportunidades é essencial para o sucesso de qualquer projeto. Segundo Gutierrez, Bella e Quelhas (2019), ferramentas e técnicas adequadas são fundamentais para identificar e classificar esses elementos. Nesse contexto, a matriz de risco destaca-se como uma ferramenta estratégica amplamente utilizada na gestão de projetos, por permitir a priorização de riscos e oportunidades conforme suas probabilidades e impactos. Conforme Machado e Silveira (2017), os riscos podem ser categorizados como internos, externos, tecnológicos ou operacionais, enquanto as oportunidades geralmente decorrem de melhorias ou inovações no processo.

    A seguir, apresenta-se a matriz de riscos e oportunidades do projeto. Essa ferramenta não apenas cumpre o papel operacional de identificação de ameaças, mas também orienta a tomada de decisão estratégica da equipe, permitindo antecipar cenários críticos e maximizar as chances de sucesso do projeto.

<p align="center"><b>Figura 1</b> - Matriz de Risco</p>
<p align="center"><img src="assets/matriz_de_risco.png" alt="Matriz de Risco"></p>
<p align="center">Material produzido pelos autores (2025).</p>

    Ademais, por meio dessa matriz, torna-se possível identificar e priorizar as ameaças do projeto, sejam elas decorrentes de falhas internas ou de fatores externos imprevistos. Classificando esses riscos, a equipe pode adotar medidas preventivas e corretivas para minimizar impactos negativos e melhorar a execução do projeto.

### 2.1. Tabela de Riscos

| **Descrição do Risco** | **Explicação** | **Plano de Ação** | **Responsável** | **Prazo** |
| :--- | :--- | :--- | :--- | :--- |
| Adoção da nova plataforma pela equipe interna | Risco interno e tecnológico: a complexidade da nova arquitetura (microsserviços, Kubernetes, etc.) pode gerar uma curva de aprendizado íngreme para a equipe, gerando erros operacionais e atrasos na manutenção. | Criar documentação detalhada e um manual de operação claro. | Líder Técnico | Antes da entrega do projeto |
| Indisponibilidade de ingressos após a compra | Risco tecnológico: falhas na lógica de estoque podem levar à venda de ingressos que já foram comprados ou bloqueados, gerando transtornos para os clientes e danos à credibilidade da empresa. | Desenvolver um sistema de controle de estoque e bloqueio de ingressos. Implementar testes unitários e de integração rigorosos para a lógica de vendas. | Líder Técnico | Durante a fase de desenvolvimento e validação |
| Falhas na comunicação entre microsserviços | Risco tecnológico: a complexidade da arquitetura de microsserviços aumenta a probabilidade de falhas de comunicação entre os serviços, causando lentidão e indisponibilidade de funcionalidades. | Implementar um sistema de monitoramento para identificar gargalos. | Líder Técnico | Durante a fase de desenvolvimento e testes |
| Desalinhamento com as expectativas do cliente | Risco externo: o resultado final do projeto pode não atender totalmente às necessidades ou expectativas da PulseStage, gerando insatisfação e a necessidade de retrabalho. | Manter uma comunicação constante com os stakeholders. Realizar demonstrações regulares e coletar feedback em cada etapa de desenvolvimento. | Líder do Projeto | Contínuo, durante todas as fases |
| Falta de experiência da equipe com a nova tecnologia | Risco interno: a equipe da startup pode não ter o nível de experiência necessário em microsserviços, o que pode levar a erros de arquitetura e desenvolvimento. | Alocar os membros da equipe em projetos de prova de conceito antes de iniciar a construção principal. | Líder do Projeto | Fase de planejamento e design inicial |
| Atraso na entrega do MVP | Risco operacional: imprevistos no desenvolvimento ou na infraestrutura podem adiar o lançamento do produto mínimo viável, comprometendo o cronograma. | Usar metodologias ágeis (Scrum, Kanban) para gerenciar o projeto com metas semanais. Identificar e mitigar dependências e gargalos de forma proativa. | Líder do Projeto | Contínuo, durante todas as fases |
| Falha no teste de carga | Risco tecnológico: se o teste de carga não simular adequadamente o volume real de acessos, a plataforma poderá falhar sob demanda crítica, replicando o problema do sistema legado. | Realizar testes de carga incrementais e simular múltiplos cenários de pico de acesso. Utilizar dados históricos de eventos da PulseStage para basear os testes. | Líder Técnico | Durante a fase de validação |
| Escalabilidade insuficiente | Risco tecnológico: a plataforma pode não escalar de forma eficiente para lidar com um volume inesperadamente alto de acessos simultâneos, resultando em lentidão ou indisponibilidade. | Garantir que a arquitetura de microsserviços permita um escalonamento horizontal e automático dos recursos. Realizar testes de estresse para validar a capacidade máxima. | Líder Técnico | Durante a fase de desenvolvimento |
| Ameaças de segurança e ataques cibernéticos | Risco externo e tecnológico: a plataforma, ao lidar com alto volume de transações e dados sensíveis, torna-se um alvo potencial para ataques, vazamento de dados ou fraudes, prejudicando a reputação. | Realizar testes de penetração. | Líder Técnico | Durante todas as fases de desenvolvimento e em produção |
| Problemas de conformidade com a LGPD | Risco legal e externo: o novo sistema pode não seguir todas as exigências da Lei Geral de Proteção de Dados, expondo a PulseStage a multas e sanções legais, além de danos à reputação. | Contratar consultoria jurídica para validar a conformidade com a LGPD. Incorporar práticas de privacidade por design em todas as etapas do projeto. | Líder de Negócio | Fase de Análise e Design da Arquitetura |

### 2.2. Tabela de Oportunidades

| **Descrição da Oportunidade** | **Explicação** | **Plano de Ação** | **Responsável** | **Prazo** |
| :--- | :--- | :--- | :--- | :--- |
| Melhoria da Reputação da Marca | A plataforma estável e de alto desempenho fortalecerá a imagem da PulseStage como uma empresa confiável e inovadora no setor de entretenimento. | Criar um plano de comunicação para destacar os novos diferenciais da plataforma. | Líder de Negócio | Contínuo, a partir do lançamento do MVP |
| Otimização de Custos de Infraestrutura | A migração para a nuvem com Kubernetes permite uma gestão mais eficiente dos recursos, pagando apenas pelo que é usado e evitando gastos excessivos. | Implementar ferramentas de monitoramento de custos. Otimizar a alocação de recursos em tempo real. | Líder Técnico | Contínuo, a partir da fase de implementação |
| Aumento da Conversão de Vendas | A redução de falhas e lentidão no sistema durante picos de acesso diminui a taxa de desistência de compras, aumentando as vendas e a receita. | Otimizar a jornada de compra do usuário com um fluxo simplificado. Realizar testes na interface para identificar pontos de melhoria. | Líder de Negócio | Lançamento do MVP |
| Melhoria na Gestão de Estoques de Ingressos | O novo sistema oferecerá um controle mais preciso e em tempo real dos ingressos, minimizando overbooking e perda de vendas. | Integrar validações rigorosas na lógica de compra. | Líder Técnico | Lançamento do MVP |
| Fidelização de Clientes | Uma experiência de compra fluida e sem falhas aumenta a confiança e a lealdade dos usuários, transformando-os em clientes recorrentes. | Coletar feedback e realizar pesquisas de satisfação. | Líder de Negócio | Contínuo, após a finalização do MVP |
| Atração de Novos Parceiros de Negócio | A estabilidade e a capacidade de suportar alta demanda tornam a PulseStage uma parceira mais atraente para organizadores de grandes eventos. | Criar um documento com informações detalhadas sobre as capacidades da plataforma. | Líder de Negócio | Após a estabilização da plataforma |

    Por fim, a matriz de risco configura-se como uma ferramenta estratégica que proporciona uma visão abrangente dos riscos e oportunidades do projeto. A partir dessa análise, a equipe pode adotar ações assertivas de mitigação e aproveitamento, promovendo a tomada de decisões alinhada aos objetivos do projeto e aumentando significativamente suas chances de êxito.

## 3. Value Proposition Canvas

    O Value Proposition Canvas é uma ferramenta visual que ajuda a mapear e alinhar a proposta de valor de uma solução com as necessidades reais do cliente. Ele é dividido em duas partes principais: o perfil do cliente (tarefas, dores e ganhos) e a proposta de valor (produtos/serviços, aliviadores e criadores de ganhos). Esta análise permite identificar como a solução tecnológica desenvolvida pelo grupo irá atender especificamente às demandas do negócio de venda de ingressos.

<p align="center"><b>Figura 2</b> - Value Proposition Canvas</p>
<p align="center"><img src="assets/Canvas_Proposta_de_Valor.png" alt="Value Proposition Canvas"></p>
<p align="center">Material produzido pelos autores (2025).</p>


### 3.1. Tarefas do Cliente

    Atividades e responsabilidades essenciais que o cliente precisa realizar para manter seu negócio funcionando:

    - Manter a plataforma ativa e estável para venda de ingressos mesmo em picos de alta demanda.
    - Garantir operação segura e em conformidade com a LGPD durante todo o fluxo de compra.
    - Oferecer boa experiência ao usuário (gerando conversão e fidelização).
    - Ter visibilidade operacional em tempo real (métricas, dashboards).

### 3.2. Dores (problemas atuais)

    Principais desafios e obstáculos que impedem o cliente de executar suas tarefas com eficiência:

    - Quedas e indisponibilidade durante picos de venda, gerando perda de receita e danos reputacionais.
    - Sistema legado/monolito difícil de escalar.
    - Falta de visibilidade em tempo real sobre desempenho e estabilidade da plataforma.
    - Vulnerabilidades de segurança (risco de fraudes, problemas de privacidade e não conformidade com LGPD).
    - Risco de overselling e problemas de controle de acesso em momentos de alta concorrência.

### 3.3. Ganhos (benefícios desejados)

    Resultados positivos e benefícios que o cliente espera alcançar ao superar suas dores:

    - Menor probabilidade de quedas em eventos de alta demanda, ocasionando menores perdas financeiras.
    - Aumento de receita por maior conversão e fidelização (melhor experiência de compra).
    - Melhoria na reputação e relacionamento com o cliente.
    - Visibilidade operacional contínua para tomada de decisão rápida.

### 3.4. Produtos & Serviços (o que a solução entrega)

    Componentes técnicos e funcionais que compõem a proposta de solução:

    - Plataforma de venda de ingressos escalável e altamente disponível (arquitetura preparada para picos).
    - Testes de carga e desempenho.
    - Modernização da infraestrutura: migração de monolito para arquitetura de microserviços, preferencialmente, devem ser containerizados (Docker) e orquestrados (Kubernetes).
    - Autenticação robusta e práticas de segurança/privacidade alinhadas à LGPD.
    - Ferramentas de monitoramento e observability com métricas de estabilidade (logs, métricas).
    - Dashboards operacionais em tempo real.

### 3.5. Aliviadores (como a solução mitiga as dores)

    Estratégias e recursos específicos que a solução deve oferecer para resolver os problemas identificados:

    - Migração para infraestrutura cloud-native, escalável e modular (permite escalar sob demanda).
    - Fila virtual e reserva temporária automática (lock/hold de ingresso) para organizar o acesso e evitar overselling.
    - Testes de carga e plano de capacidade para validar comportamento em picos.
    - Monitoramento em tempo real para detecção de instabilidades + estratégias tecnológicas para reduzir impacto de falhas.

### 3.6. Criadores de Ganho (como a solução gera valor extra)

    Funcionalidades e benefícios adicionais que a solução pode proporcionar além de resolver as dores:

    - Alta disponibilidade comprovada em picos → confiança do cliente e aumento de vendas.
    - Dashboards e métricas em tempo real que permitem otimização contínua da operação.
    - Arquitetura cloud-native + microserviços containerizados (agilidade para lançar melhorias e reduzir tempo de manutenção).
    - Melhor experiência do usuário (UX) durante compra → maior conversão e retenção.
    - Redução de riscos legais e de fraude pela conformidade e controles de segurança.

## 4. Análise Financeira do Projeto

    Esta análise financeira consolida as **estimativas de custo do MVP para 12 meses**. O objetivo é definir o **custo total do projeto (TCO)** a partir das premissas de escopo e operação, decompondo **investimentos de implantação**, **despesas operacionais de base** e **custos de picos de tráfego**. O documento também registra as **premissas** que sustentam cada valor e as **variáveis de maior impacto** no orçamento. As estimativas são **iterativas** e devem ser atualizadas conforme surgirem medições de uso, resultados de testes de carga e custos observados em produção.

### 4.1. Arquitetura Tecnológica

- **Compute:** EC2 m5.large
    - **Worker**
    - **Master** 
    - **K6** 
    - **Bastion Host** 
- **Banco:** DynamoDB (NoSQL, reserva anual)
- **Estático/arquivos:** S3 Bucket (frontend)
- **Mensageria:** SQS FIFO
- **Serverless:** AWS Lambda (consumidora de fila)
- **Balanceamento:** Application Load Balancer
- Extras: CloudWatch, Route53, etc.

---

### 4.2. Investimento Inicial (setup de 10 semanas)

| **Item**                                 | **Valor (R$)**   |
| :---------------------------------------- | --------------:  |
| **Equipe (7 × R$4.500 × 2,5 meses)**     | **78.750**       |
| Ferramentas/overhead de dev/test         | 4.000            |
| IaC/Terraform & VPC/IAM mínimos          | 6.000            |
| CI/CD (pipelines, artefatos)             | 5.000            |
| Observabilidade (dashboards/alarms)      | 5.000            |
| Testes de carga até 50k                  | 4.000            |
| Documentação + KT/handoff                | 2.000            |
| Setup DynamoDB (reserva AWS)             | 1.008            |
| **Subtotal setup (build + one-offs)**    | **105.758**      |

---

### 4.3. Custos Operacionais Mensais (baseline)

Valores segundo AWS Pricing Calculator (BRL = USD × 5,60):

| **Item**           | **Valor Mensal (R$)** |
| ------------------ | --------------------: |
| **EC2 Worker**     | **387**               |
| EC2 Master         | 387                   |
| EC2 K6             | 387                   |
| Bastion Host       | 387                   |
| S3                 | 59                    |
| **ALB**            | **3.363**             |
| DynamoDB           | 216                   |
| SQS FIFO           | 28                    |
| Lambda             | 439                   |
| **Total baseline** | **5.653**             |

**Total baseline (mês): ~R$ 5.653** → **Ano:** **R$ 68.845**

---

### 4.4. Cenários Operacionais (picos)

- **Premissa:** **24 h/ano** de janelas de pico
- **Custo incremental/h (compute extra + ALB + Lambda + SQS + S3):** ~**R$ 800/h**
- **Total anual de picos (estimado):** **R$ 20.000**

---

### 4.5. Totais Anuais (12 meses)

| **Componente**              | **Valor (R$)**   |
| :-------------------------- | --------------:  |
| Setup (build + one-offs)    | 105.758          |
| OPEX baseline (12 meses)    | 68.845           |
| Picos (24 h/ano × ~R$ 800/h)| 20.000           |
| Reserva/contingência (10%)  | 6.884            |
| **Total Ano 1 (TCO)**       | **201.487**      |

---

### 4.6. Receita & ROI (Cenários)

**Premissas:**
- Megaevento = **50.000 ingressos**
- Cenário A: **fee fixo R$ 3,00/ingresso** → **R$ 150.000**/megaevento
- Cenário B: **take rate 7%** sobre tíquete médio **R$ 120** → **R$ 420.000**/megaevento

#### Cenário A — Fee fixo (R$ 3/ingresso)

| **Megaeventos/ano** | **Receita (R$)** | **TCO (R$)** | **Resultado (R$)** | **ROI (%)** | **Payback** |
| ---: | -----------: | ----------: | ------------: | -------: | -------: |
| 1    | 150.000      | 201.487     | -51.487       | -26      | Não      |
| 2    | 300.000      | 201.487     | 98.513        | 49       | Sim      |
| 3    | 450.000      | 201.487     | 248.513       | 123      | Sim      |
| 5    | 750.000      | 201.487     | 548.513       | 272      | Sim      |
| 8    | 1.200.000    | 201.487     | 998.513       | 496      | Sim      |
| 10   | 1.500.000    | 201.487     | 1.298.513     | 645      | Sim      |

**Breakeven:** ~**1,34** megaevento(s)

---

#### Cenário B — Take rate (7% sobre R$ 120)

| **Megaeventos/ano** | **Receita (R$)** | **TCO (R$)** | **Resultado (R$)** | **ROI (%)** | **Payback** |
| ---: | -----------: | ----------: | ------------: | -------: | -------: |
| 1    | 420.000      | 201.487     | 218.513       | 108      | Sim      |
| 2    | 840.000      | 201.487     | 638.513       | 317      | Sim      |
| 3    | 1.260.000    | 201.487     | 1.058.513     | 525      | Sim      |
| 5    | 2.100.000    | 201.487     | 1.898.513     | 942      | Sim      |
| 8    | 3.360.000    | 201.487     | 3.158.513     | 1.568    | Sim      |
| 10   | 4.200.000    | 201.487     | 3.998.513     | 1.985    | Sim      |

**Breakeven:** ~**0,48** megaevento(s)

---

### 4.7. Conclusão

    Os resultados desta análise fornecem uma **âncora inicial** para o orçamento do MVP, permitindo que o grupo discuta viabilidade e priorização com base em números. Ao decompor o investimento em setup, operação recorrente e picos de demanda, o documento evidencia os principais **motores de custo** e as **alavancas de otimização** que podem ser exploradas à medida que o produto evolui.

    Esta seção tem como objetivo **sustentar decisões do projeto** — como dimensionamento de infraestrutura, escolhas de arquitetura e definição de escopo — e **registrar as premissas** que justificam cada valor. As cifras são **estimativas orientativas** e devem ser refinadas com dados empíricos (métricas de uso, testes de carga e custos reais).

## 5. Análise de impacto do projeto na perspectivas dos ODS (Objetivos Desenvolvimento Sustentável) da ONU

### 5.1. Impacto nos ODS

**Contribuições diretas:** ODS 9, 8, 10, 16.

    O impacto é principalmente **econômico e institucional** (confiabilidade, antifraude, governança), com efeitos **sociais** (inclusão e acessibilidade) e **ambientais condicionais** (eficiência em nuvem e paperless).

### 5.2. Mapeamento ODS → Contribuição, Metas e Indicadores (Tempo de 12–18 meses)

**ODS 9 — Indústria, Inovação e Infraestrutura (alto, direto)**

    - **Como contribui:** Microsserviços, Kubernetes e nuvem elevam resiliência, escalabilidade e ritmo de inovação.
    - **Metas ODS:** 9.1 (infraestrutura de qualidade), 9.4 (modernização eficiente/sustentável).
    - **Indicadores (alvos):**
        - Disponibilidade ≥ 99,99% em janelas de abertura.
        - ≤ 300 ms sob pico definido no teste de carga.
        - Throughput sustentado com degradação < 5% durante fila de alta demanda.

**ODS 8 — Trabalho Decente e Crescimento Econômico (alto, direto)**

    - **Como contribui:** Menos quedas, maior conversão e previsibilidade de receita; estímulo à economia da cultura/eventos.
    - **Metas ODS:** 8.2 (produtividade via tecnologia), 8.9 (turismo/cultura sustentável).
    - **Indicadores (alvos):**
        - Conversão: +15–25% vs. baseline em aberturas de alta demanda.
        - Receita salva por downtime evitado: ≥ R$ 300 mil/evento.
        - Tempo médio de fila < 2 min; abandono de carrinho −20%.

**ODS 10 — Redução das Desigualdades (médio/alto, direto)**

    - **Como contribui:** Execução correta de quotas (Meia, PcD, Idoso etc.), acessibilidade (WCAG), filas justas.
    - **Metas ODS:** 10.2 (inclusão social), 10.3 (igualdade de oportunidades).
    - **Indicadores (alvos):**
        - Violações de quota: 0, auditoria automática em 100% das transações com benefício.

**ODS 16 — Paz, Justiça e Instituições Eficazes (alto, direto)**

    - **Como contribui:** Antifraude, trilhas de auditoria, prevenção a bots/escálpers, LGPD by design.
    - **Metas ODS:** 16.5 (reduzir fraude), 16.6 (transparência/efetividade).
    - **Indicadores (alvos):**
        - Chargeback por fraude: −40% em 12 meses.
        - Detecção/bloqueio de bots: > 95% das tentativas.
        - Limitação de compras por CPF.

### 5.3. Requisitos do MVP com Ganho de ODS

    - **Fila justa e resiliente** (ODS 9, 16): aleatorização controlada, limites por CPF, proteção anti-bot.
    - **Reserva/estoque corretos** (ODS 16): bloqueio temporário com timeout auditável, retorno automático ao inventário e trilhas de auditoria.
    - **Quotas e acessibilidade** (ODS 10): validações de meia/PcD; UX intuitiva e inclusiva.

## Referências

1.    GUTIERREZ, L. H.; BELLA, M. R. V.; QUELHAS, O. L. G. Gestão de riscos de projetos e stakeholders: propõe um modelo integrando a percepção de riscos de stakeholders. *Revista de Gestão e Projetos*, 2019.

2.    KIM, W. C.; MAUBORGNE, R. Blue Ocean Strategy. Harvard Business Review Press, 2005.

3.    MACHADO, F. P.; SILVEIRA, G. Gerenciamento de riscos em projetos: estudo de caso aplicando a metodologia PMI em uma mineradora. *Revista Gestão & Tecnologia*, 2017.
