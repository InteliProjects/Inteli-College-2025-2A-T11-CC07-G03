# Back-end

## Introdução

&emsp;Este documento tem como objetivo registrar e detalhar o desenvolvimento do back-end realizado na Sprint 2. Para isso, serão descritos os endpoints implementados, acompanhados de seus respectivos testes executados no Postman, assegurando a validação das funcionalidades. Além disso, será apresentada uma matriz de rastreabilidade, que permite relacionar os requisitos às entregas realizadas, garantindo visibilidade, organização e alinhamento com os objetivos da sprint.

## Endpoints

### Events

Esse endpoint é responsável por listar todos os eventos cadastrados no banco de dados. Ele retorna uma lista de objetos contendo id, name, image, date e localization. Caso não existam eventos cadastrados, retorna uma lista vazia.

<p align="center"><b>Video 1 - Teste postman Events</b></p>
<p align="center"><video src="assets/endpoint/endpoint_list.mp4" alt="endpoint x"></p>
<p align="center">Material produzido pelos autores (2025).</p>


### register

Esse endpoint é responsável por criar um novo usuário. Ele recebe username, email e password. Caso o email já exista, retorna erro de conflito. Se os dados forem válidos, o usuário é salvo no banco com a senha criptografada.

<p align="center"><b>Video 2 - Teste postman register</b> - Matriz de Risco</p>
<p align="center"><video src="assets/endpoint/endpoint_register.mp4" alt="endpoint x"></p>
<p align="center">Material produzido pelos autores (2025).</p>

### login

Esse endpoint permite que o usuário faça login em sua conta. Ele verifica o email e a password.

- Se as credenciais forem válidas, retorna sucesso.

-Se o usuário não existir ou a senha estiver incorreta, retorna erro apropriado.

<p align="center"><b>Video 3 - Teste postman login</b></p>
<p align="center"><video src="assets/endpoint/endpoint_login.mp4" alt="endpoint x"></p>
<p align="center">Material produzido pelos autores (2025).</p>

### change password

Esse endpoint é usado para alterar a senha de um usuário existente.

- Se o email for encontrado, a senha é atualizada no banco após ser criptografada.

- Se o email não existir, retorna erro de usuário não encontrado.

<p align="center"><b>Video 4 - Teste postman change password</b></p>
<p align="center"><video src="assets/endpoint/endpoint_changepassword.mp4" alt="endpoint x"></p>
<p align="center">Material produzido pelos autores (2025).</p>

### delete user

Esse endpoint permite excluir a conta de um usuário.

- Ele exige o email e a password atuais.

- Primeiro é testado com senha incorreta, retornando erro.

- Em seguida, é testado com a senha correta, e o usuário é removido definitivamente.

<p align="center"><b>Video 5 - Teste postman delete user</b></p>
<p align="center"><video src="assets/endpoint/endpoint_deletuser.mp4" alt="endpoint x"></p>
<p align="center">Material produzido pelos autores (2025).</p>

## Matriz de Rastreabilidade de Requisitos Funcionais 

&emsp;A matriz de rastreabilidade tem como objetivo garantir que cada requisito funcional foi contemplado na implementação e devidamente testado.
Ela relaciona os requisitos (RFs) com os endpoints criados e os testes executados no Postman (registrados em vídeo).

| Código | Requisito Funcional     | Endpoint               | Método HTTP | Teste Postman                                           |
| ------ | ----------------------- | ---------------------- | ----------- | ------------------------------------------------------- |
| RF1    | Autenticação de usuário | `/auth/register`       | POST        | Vídeo 2 – Criação de usuário                            |
| RF1    | Autenticação de usuário | `/auth/login`          | POST        | Vídeo 3 – Login (sucesso e erro)                        |
| RF1    | Autenticação de usuário | `/auth/reset-password` | POST        | Vídeo 4 – Alteração de senha (sucesso e erro)           |
| RF1    | Autenticação de usuário | `/auth/delete-user`    | POST        | Vídeo 5 – Exclusão de conta (senha incorreta e correta) |
| RF2    | Listar eventos          | `/events`              | GET         | Vídeo 1 – Listagem de eventos                           |

### Observações

&emsp;Os requisitos funcionais RF3 (Compra de ingressos), RF4 (Fila virtual), RF5 (Reserva temporária) e RF6 (Notificações) ainda não foram implementados nesta etapa do projeto, estando previstos para fases posteriores do desenvolvimento.

&emsp;Esta matriz evidencia que os requisitos RF1 (Autenticação) e RF2 (Listagem de eventos) foram devidamente implementados e validados por meio de testes no Postman.

## Demonstração de Integração Front–Back

    Nesta seção é apresentada a integração entre os microsserviços desenvolvidos e a interface do usuário (frontend). O objetivo é comprovar que os endpoints implementados foram corretamente consumidos pelo sistema cliente, garantindo a comunicação entre as camadas.

<p align="center"><b>Video 6 - Demosntação da integração</b> </p>
<p align="center"><video src="assets/integração.mp4" alt="integração"></p>
<p align="center">Material produzido pelos autores (2025).</p>