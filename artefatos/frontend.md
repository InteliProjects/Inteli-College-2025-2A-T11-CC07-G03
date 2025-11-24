## Documentação do Frontend

Esta documentação descreve a arquitetura, fluxos de navegação, componentes, estado, modelos de dados e evidências a serem registradas do frontend atual do projeto.

### 1. Visão Geral
- **Stack principal**: Next.js (App Router), React 18, TypeScript, Swiper para carrosséis, Radix UI/Shadcn (componentes), Tailwind/PostCSS (estilos), React Router instalado mas telas consumidas via Next `app/`.
- **Estrutura principal**: páginas em `apps/frontend/app`, componentes e hooks reutilizáveis em `apps/frontend/src`.
- **Estado de domínio**: contextos `useAuth` e `useCart`; dados de eventos consumidos do backend em `useEvents`.


### 2. Estrutura de Pastas
```
apps/frontend/
  app/
    page.tsx
    login/page.tsx
    register/page.tsx
    my-tickets/page.tsx
    events/[eventId]/page.tsx
    events/[eventId]/queue/page.tsx
    events/[eventId]/tickets/page.tsx
  src/
    App.tsx
    components/
      Layout/{Header.tsx, Footer.tsx}
      EventCard/EventCard.tsx
    hooks/{useAuth.tsx,useCart.tsx,useEvents.ts}
    my-pages/
      {Home.tsx, Login.tsx, Register.tsx, Cart.tsx, Payment.tsx}
      events/{EventDetails.tsx, EventQueue.tsx, MyTickets.tsx, TicketSelection.tsx}
    types/index.ts
```

### 3. Navegação e Fluxos Principais
- Home (`/`): lista carrosséis por tipo de evento; clique leva a `/events/[eventId]`.
- Detalhes do Evento (`/events/[eventId]`): visão do evento, CTA para fila em `/events/[eventId]/queue`.
- Fila Virtual (`/events/[eventId]/queue`): simula espera e redireciona para seleção de ingressos.
- Seleção de Ingressos (`/events/[eventId]/tickets`): seleção de setor/tipo/quantidade; segue para pagamento.
- Carrinho (`/cart`): resumo dos itens adicionados via `useCart`.
- Pagamento (`/payment`): seleção de método (cartão/pix), validações básicas e finalização.
- Autenticação (`/login`, `/register`): formulários consumindo `useAuth`.
- Meus Ingressos (`/my-tickets`): listas de eventos futuros/passados do usuário.

### 4. Estado e Hooks
- `useAuth` (`src/hooks/useAuth.tsx`): mantém `AuthState` com `user`, `isAuthenticated`, `isLoading`. Integra com backend em rotas de autenticação para login e registro. Observação: `register` envia `username`, `email`, `password`.
- `useCart` (`src/hooks/useCart.tsx`): gerencia `CartItem[]` e expõe `addItem`, `removeItem`, `updateQuantity`, `clearCart`, `getTotalPrice`, `getTotalItems`.
- `useEvents` (`src/hooks/useEvents.ts`): busca eventos via requisição HTTP ao backend. Utilitários `getEventsByType`, `getEventById` e `fetchEventById`.

### 5. Modelos de Dados (tipos principais)
- `User`, `Event`, `EventType`, `EventGenre`, `Ticket`, `TicketType`, `Purchase`, `CartItem`, `AuthState`, `RegisterFormData`, `LoginFormData` em `src/types/index.ts`.

### 6. Funcionalidades Implementadas
- Home: carrossel de destaques e carrosséis por categoria (Swiper); navegação para detalhes.
- Detalhes do Evento: informações, política, local, produtor; CTA de compra e compartilhamento.
- Fila Virtual: contagem regressiva e progress bar; redirecionamento automático.
- Seleção de Ingressos: filtro por setor, incremento/decremento, resumo, subtotal/taxa/total, seguir para pagamento.
- Carrinho: lista itens do contexto, resumo e navegação para pagamento.
- Pagamento: seleção de método, formulário de cartão, PIX com cópia, termos de uso.
- Login/Registro: formulários com validações HTML5 mínimas e uso do contexto `useAuth`.
- Meus Ingressos: seções “Em breve” e “Encerrados” com carrossel.

### 7. Matriz de Rastreabilidade (RFs ↔ Telas/Componentes ↔ Hooks/Estado)
| Código | Descrição resumida | Telas/Rotas | Componentes/Seções | Hooks/Estado |
| ----- | ----- | ----- | ----- | ----- |
| RF1 | Autenticação | `/login`, `/register`, header (ação de usuário) | `Login`, `Register`, `Header` | `useAuth` |
| RF2 | Listar eventos | `/` (Home), `/my-tickets` | `Home`, `EventCard`, `MyTickets` | `useEvents` |
| RF3 | Compra de ingressos | `/events/[id]` → fila → tickets → `/payment` | `EventDetails`, `EventQueue`, `TicketSelection`, `Payment`, `Cart` | `useCart`, `useEvents` |
| RF4 | Fila virtual | `/events/[id]/queue` | `EventQueue` | — |
| RF5 | Reserva temporária | Seleção/Tickets e fluxo de compra (conceito) | `TicketSelection`, `Cart` | `useCart` |
| RF6 | Notificações | Feedbacks básicos e alerts | `Payment` (alerts), formulários | `useAuth` |

Notas:
- A UI suporta seleção/quantidade e cálculo de totais. Integrações de notificação (e-mail) são responsabilidade do backend.

### 8. Relatório de Testes de Validação de Entradas 
Metodologia: testes manuais executados no frontend (validação de formato/obrigatoriedade antes de transações com o backend). Navegador: Chrome recente. Ambiente: build atual do frontend na EC2.

Resumo dos resultados por módulo:
- Login: 3/4 Aprovados; 1 Parcial (erro backend não exibido ao usuário).
- Registro: 5/6 Aprovados; 1 Parcial (erro backend não exibido ao usuário).
- Seleção de Ingressos: 3/3 Aprovados.
- Pagamento (Cartão/Pix): 5/6 Aprovados; 1 Não implementado (formato do cartão).

Casos de teste detalhados:
- CT-LG-01 (Login) — Campos obrigatórios vazios
  - Passos: abrir `/login`, submeter sem preencher.
  - Esperado: bloqueio do submit pelos `required` do HTML5.
  - Obtido: bloqueado. Status: Aprovado.
- CT-LG-02 (Login) — E-mail inválido
  - Passos: preencher `email="abc"`, `password="qualquer"`, submeter.
  - Esperado: bloqueio pelo `type="email"` (HTML5).
  - Obtido: bloqueado. Status: Aprovado.
- CT-LG-03 (Login) — Credenciais válidas
  - Passos: e-mail válido + senha, submeter.
  - Esperado: login com redirecionamento para `/`.
  - Obtido: redireciona. Status: Aprovado.
- CT-LG-04 (Login) — Erro retornado pelo backend
  - Passos: usar credenciais inválidas; backend retorna erro.
  - Esperado: exibir mensagem de erro ao usuário.
  - Obtido: erro é lançado e capturado, porém apenas logado no console; sem feedback visual. Status: Parcial.

- CT-RG-01 (Registro) — Campos obrigatórios vazios
  - Passos: submeter sem preencher.
  - Esperado: bloqueio por `required`.
  - Obtido: bloqueado. Status: Aprovado.
- CT-RG-02 (Registro) — E-mail inválido
  - Passos: `email="abc"` e demais obrigatórios, submeter.
  - Esperado: bloqueio por `type="email"`.
  - Obtido: bloqueado. Status: Aprovado.
- CT-RG-03 (Registro) — Data de nascimento não preenchida
  - Passos: omitir `birthDate`, submeter.
  - Esperado: bloqueio por `required`.
  - Obtido: bloqueado. Status: Aprovado.
- CT-RG-04 (Registro) — Gênero/cidade/estado vazios
  - Passos: omitir campos, submeter.
  - Esperado: bloqueio por `required`.
  - Obtido: bloqueado. Status: Aprovado.
- CT-RG-05 (Registro) — Dados válidos
  - Passos: preencher todos, submeter.
  - Esperado: registro e redirecionamento `/`.
  - Obtido: redireciona. Status: Aprovado.
- CT-RG-06 (Registro) — Erro retornado pelo backend
  - Passos: enviar dados que provoquem erro (ex.: falta de `password`).
  - Esperado: exibir mensagem amigável ao usuário.
  - Obtido: erro é lançado e logado; sem feedback visual. Status: Parcial.

- CT-TK-01 (Tickets) — Quantidade negativa
  - Passos: reduzir quantidade abaixo de 0.
  - Esperado: `Math.max(0, ...)` impede valores negativos.
  - Obtido: não fica negativo. Status: Aprovado.
- CT-TK-02 (Tickets) — Finalizar sem itens
  - Passos: não selecionar ingressos e clicar “Finalizar”.
  - Esperado: botão desabilitado com total 0.
  - Obtido: desabilitado. Status: Aprovado.
- CT-TK-03 (Tickets) — Cálculo de subtotal/taxa/total
  - Passos: adicionar itens; conferir valores.
  - Esperado: total = subtotal + 10% (na tela de tickets) e 25% (no carrinho/pagamento).
  - Obtido: conforme implementação. Status: Aprovado.

- CT-PG-01 (Pagamento) — Prosseguir sem aceitar termos
  - Passos: selecionar método e tentar finalizar sem marcar termos.
  - Esperado: alerta “aceite os termos”.
  - Obtido: alerta exibido. Status: Aprovado.
- CT-PG-02 (Pagamento) — Finalizar sem selecionar método
  - Passos: clicar “Finalizar” sem método escolhido.
  - Esperado: alerta “Selecione uma forma de pagamento”.
  - Obtido: alerta exibido. Status: Aprovado.
- CT-PG-03 (Cartão) — Campos obrigatórios ausentes
  - Passos: escolher Visa/Mastercard, não preencher `cardName/cardNumber/cvc`, aceitar termos e finalizar.
  - Esperado: alerta solicitando preenchimento dos dados do cartão.
  - Obtido: alerta exibido. Status: Aprovado.
- CT-PG-04 (Cartão) — Formato do número do cartão
  - Passos: inserir número inválido (ex.: letras), aceitar termos e finalizar.
  - Esperado: validação de formato/máscara/Luhn.
  - Obtido: não há validação de formato (somente obrigatoriedade). Status: Não implementado.
- CT-PG-05 (PIX) — Sem aceitar termos
  - Passos: escolher PIX, não aceitar termos e finalizar.
  - Esperado: bloqueio por termos.
  - Obtido: bloqueado. Status: Aprovado.
- CT-PG-06 (PIX) — Fluxo válido
  - Passos: escolher PIX, aceitar termos, finalizar.
  - Esperado: sucesso e retorno à Home.
  - Obtido: sucesso. Status: Aprovado.

### 9. Vídeo de Demonstração
- Link: [Vídeo de Deomnstração](https://drive.google.com/file/d/1HgsxlEmrlcbSC-rodzTVrTsqH3EjqON_/view?usp=sharing)

### 10. Padrões de UI/UX e Componentização
- Componentes reutilizáveis: `Header`, `Footer`, `EventCard` e componentes Shadcn/Radix.
- Responsividade: carrosséis configurados com `breakpoints` no Swiper; estilos globais em `app/globals.css` e `src/index.css`.
- Acessibilidade: labels em inputs, `aria-label` em botões/ícones (ex.: Header, Footer), foco em navegação simples.

## 11. Responsividade e Acessibilidade

Como este é um site de venda de ingressos, garantir que todos consigam navegar e comprar de forma prática, independentemente do dispositivo, é muito importante. O layout foi pensado para se adaptar a diferentes tamanhos de tela, desde desktops até celulares.

![Tela Responsiva](assets//tela-responsiva1.png)
![Tela Responsiva](assets//tela-responsiva2.png)

### Responsividade
As páginas, especialmente as de listagem e detalhes de eventos, utilizam um design flexível que reorganiza e redimensiona elementos conforme o tamanho da tela. Por exemplo, a página inicial ajusta a quantidade de itens exibidos em cada carrossel de acordo com a largura do dispositivo.  
O Tailwind CSS foi usado para facilitar a criação de layouts adaptáveis em diferentes breakpoints (sm, md, lg), garantindo boa visualização em smartphones e tablets.

### Acessibilidade (A11y)
O projeto segue diretrizes básicas de acessibilidade para tornar a experiência inclusiva:

- **Componentes acessíveis:** Utilizamos Radix UI e Shadcn, que já vêm com atributos de acessibilidade (aria-*) e gerenciamento de foco integrados.  
- **Semântica:** Elementos HTML foram escolhidos de forma semântica (`<button>`, `<form>`, `<input>`), permitindo que leitores de tela interpretem corretamente o conteúdo.  
- **Contraste de cores:** As cores foram escolhidas para manter bom contraste entre texto e fundo, facilitando a leitura para pessoas com baixa visão.


### 12. Padrões de Documentação (TSDoc)
- Padrão adotado: TSDoc para comentar APIs de hooks, tipos, componentes e páginas. Referência: [TSDoc](https://tsdoc.org/).
- Exemplos aplicados no código:
  - Hooks: `useAuth`, `useCart`, `useEvents` com blocos `/** ... */`, `@remarks`, `@public`, `@example`.
  - Tipos: interfaces em `src/types/index.ts` com cabeçalho de seção e docs por campo crítico.
  - Componentes/Páginas: cabeçalhos com descrição, `@public` e observações de integração.
- Boas práticas:
  - Documentar propósito, contratos de entrada/saída, efeitos colaterais e integrações.
  - Usar {@link NomeSimbolo} para referências internas.
  - Evitar comentários redundantes e manter os exemplos executáveis quando possível.