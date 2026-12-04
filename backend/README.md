# Backend Pelu&Cia

## Arquitetura

```txt
backend/
├── config/          # Configuração de banco e inicialização de schema
├── controllers/     # Entrada HTTP: req/res e status codes
├── database/        # Criação de schema e seeds iniciais
├── repositories/    # Acesso direto ao PostgreSQL
├── routes/          # Mapeamento de endpoints do Express
├── services/        # Regras de negócio e validações
├── app.js           # Configuração do Express
└── index.js         # Entrada do backend
```

## Banco De Dados

O backend usa PostgreSQL. Para desenvolvimento local, suba o banco com Docker:

```bash
npm run db:up
```

Configure as variáveis abaixo em um arquivo `.env` na raiz do projeto:

```txt
PORT=3000
DB_HOST=localhost
DB_PORT=5434
DB_NAME=pelucia
DB_USER=postgres
DB_PASSWORD=postgres
KEYCLOAK_ISSUER=http://localhost:8080/realms/pelucia
```

Para configurar as contas iniciais e subir também o Keycloak, siga o [guia de instalação](../README.md#como-rodar-do-zero).

Ao iniciar o backend, as tabelas `voluntarios`, `noticias`, `contas_prestacao`, `configuracoes_doacao` e `mensagens_contato` são criadas se ainda não existirem.
Ao criar a tabela `noticias` em um banco novo, a API insere as notícias iniciais. As atualizações de schema em bancos existentes preservam as edições e exclusões.

## Contrato Geral

Base URL local:

```txt
http://localhost:3000
```

Respostas de sucesso:

```json
{
  "sucesso": true,
  "data": {}
}
```

Respostas de erro:

```json
{
  "sucesso": false,
  "message": "Mensagem do erro."
}
```

## Entidade Noticia

```json
{
  "id": 1,
  "titulo": "Título da notícia",
  "foto": "/images/noticias/noticia-1.webp",
  "resumo": "Resumo curto da notícia.",
  "noticia": "Texto completo da notícia.",
  "data": "2026-06-20T00:00:00.000Z",
  "tipo": "Evento",
  "criado_em": "2026-06-20T12:00:00.000Z"
}
```

O campo `foto` pode ser uma URL absoluta ou um caminho público do frontend, como `/images/noticias/noticia-1.webp`.

## Autenticação e perfil do voluntário

O Keycloak autentica os usuários pelo fluxo OpenID Connect Authorization Code com PKCE. Configure `KEYCLOAK_ISSUER` com o endereço do realm `pelucia` e envie o access token em `Authorization: Bearer <token>`. A API valida a assinatura pelas chaves públicas do realm, o emissor, a validade, a audiência `pelucia-api` e o cliente `pelucia-web`.

```http
GET /api/voluntarios/me
Authorization: Bearer <access_token>
```

O papel `voluntario` dá acesso ao próprio perfil. No primeiro acesso, um e-mail verificado no Keycloak vincula a conta a uma inscrição com e-mail correspondente. A API conserva o vínculo pelo identificador da conta. Um perfil vinculado retorna também telefone e status. As inscrições aprovadas retornam horários semanais e tarefas atribuídas por um administrador.

- `401` indica token ausente ou inválido.
- `403` indica token válido sem o papel exigido.
- As rotas administrativas exigem o papel `admin`.

```http
PUT /api/voluntarios/me/horarios
Authorization: Bearer <access_token>
Content-Type: application/json
```

```json
{
  "data": "2026-12-07",
  "turno": "manha",
  "inicio": "07:00",
  "fim": "08:30"
}
```

O endpoint grava o horário da própria inscrição aprovada e retorna o perfil atualizado. A data determina o dia da semana. Use `previousDay` para mover um horário de um dia para outro. As tarefas são gerenciadas pelo administrador em `PATCH /api/voluntarios/:id`.

`PATCH /api/voluntarios/me` atualiza `nome`, `email` de contato e `telefone` da inscrição vinculada. O e-mail de acesso continua sob gestão do Keycloak.

O administrador também pode vincular uma inscrição aprovada ao identificador informado pelo voluntário em `codigoConta` em `PATCH /api/voluntarios/:id`. Cada conta pode ficar vinculada a uma única inscrição.

## E-mails de voluntariado

Configure no ambiente do backend as variáveis abaixo. Em desenvolvimento, use um servidor SMTP local que capture as mensagens.

- `KEYCLOAK_PROVISIONER_SECRET` autentica o cliente confidencial `pelucia-provisioner`. Para configurá-lo no Keycloak local, execute `npm run infra:volunteer-email` com o Keycloak em execução e as variáveis de administração local definidas. Nos demais ambientes, configure o cliente no realm com uma conta de serviço e atribua os papéis `manage-users` e `view-realm` de `realm-management` à conta e ao escopo do cliente. No Keycloak 26.8.2, adicione também `kc-admin-api` aos escopos padrão do cliente.
- `VOLUNTEER_PASSWORD_SECRET` é um segredo estável de 32 bytes em hexadecimal. Use o mesmo valor em todas as instâncias e mantenha-o durante as novas tentativas, pois o worker precisa recuperar a mesma senha temporária até registrar o envio.
- `VOLUNTEER_LOGIN_URL` aponta para a página `/login` do frontend. Use HTTPS fora do desenvolvimento local.
- `SMTP_HOST`, `SMTP_PORT` e `SMTP_FROM` configuram o servidor e o remetente. Defina `SMTP_USER` e `SMTP_PASSWORD` se o servidor exigir autenticação. Use `SMTP_SECURE=true` para TLS implícito. A configuração padrão exige STARTTLS. Para um capturador em loopback sem TLS, use `SMTP_LOCAL_INSEGURO=true`.

Ao alterar uma inscrição para aprovada ou negada, a API grava a decisão e enfileira o e-mail na mesma transação. O worker inicia com o backend quando SMTP e URL de login estão configurados. Em caso de falha, ele agenda uma nova tentativa. O painel exibe o envio somente depois que o servidor SMTP aceita a mensagem e o backend registra a confirmação.

### Recuperação de senha pelo Keycloak

O envio de links de recuperação é feito pelo próprio Keycloak e usa as configurações de e-mail do realm, separadas das variáveis SMTP lidas pela API. No console em `/admin/`, abra o realm `pelucia`, entre em **Realm settings → Email** e configure host, porta, remetente, usuário e senha SMTP. Para a porta 587, habilite STARTTLS. Salve e use **Test connection** para confirmar o envio.

Em **Realm settings → Login**, habilite **Forgot password**. A tela de login PeluCIA então oferece **Esqueci a senha**. A pessoa informa o e-mail da conta, recebe o link e define uma nova senha no Keycloak. O link é temporário.

## Rotas De Notícias

### Listar notícias

```http
GET /api/noticias
```

Resposta `200`:

```json
{
  "sucesso": true,
  "data": [
    {
      "id": 1,
      "titulo": "Título da notícia",
      "foto": "/images/noticias/noticia-1.webp",
      "resumo": "Resumo curto.",
      "noticia": "Texto completo.",
      "data": "2026-06-20T00:00:00.000Z",
      "tipo": "Evento",
      "autor": "Equipe PeluCIA",
      "criado_em": "2026-06-20T12:00:00.000Z"
    }
  ]
}
```

### Criar notícia

```http
POST /api/noticias
Authorization: Bearer token-admin
Content-Type: application/json
```

```json
{
  "titulo": "Título da notícia",
  "foto": "/images/noticias/noticia-1.webp",
  "resumo": "Resumo curto da notícia.",
  "noticia": "Texto completo da notícia.",
  "data": "2026-06-20",
  "tipo": "Evento"
}
```

Resposta `201`: retorna a notícia criada.

O campo opcional `autor` assume `Equipe PeluCIA`. Notícias anteriores à inclusão do campo podem ter autoria sem preenchimento.

Erros esperados:

- `400`: campo obrigatório ausente ou data inválida.
- `401`: token administrativo ausente ou inválido.
- `409`: título já cadastrado.

### Editar notícia

```http
PUT /api/noticias/:id
Authorization: Bearer token-admin
Content-Type: application/json
```

Envie os mesmos campos obrigatórios da criação. Omitir `autor` conserva a autoria atual. A resposta `200` devolve a notícia atualizada. A API retorna `404` para notícia inexistente e `409` para título em uso.

### Deletar notícia

```http
DELETE /api/noticias/:id
Authorization: Bearer token-admin
```

Retorna `204 No Content` quando a notícia é removida com sucesso.

Erro esperado:

- `401`: token administrativo ausente ou inválido.
- `404`: notícia não encontrada.

## Rotas De Contato

### Criar mensagem

```http
POST /api/contato
Content-Type: application/json
```

```json
{
  "nome": "Nome completo",
  "email": "email@exemplo.com",
  "mensagem": "Mensagem enviada pelo formulário."
}
```

Resposta `201`: retorna a mensagem salva.

Erros esperados:

- `400`: campos obrigatórios ausentes ou e-mail inválido.

### Listar mensagens

```http
GET /api/contato
Authorization: Bearer token-admin
```

Resposta `200`: retorna as mensagens recebidas em ordem decrescente de criação.

O formulário de contato pode enviar `assunto` com até 200 caracteres. Mensagens anteriores mantêm o assunto vazio.

### Apagar mensagem

```http
DELETE /api/contato/:id
Authorization: Bearer token-admin
```

Resposta `204`: mensagem removida. A rota exige perfil administrador.

Erro esperado:

- `401`: token administrativo ausente ou inválido.

## Rotas De Voluntários

### Criar voluntário

```http
POST /api/voluntarios
Content-Type: application/json
```

```json
{
  "nome": "Nome completo",
  "email": "email@exemplo.com",
  "telefone": "(00) 00000-0000",
  "idade": 18,
  "disponibilidade": "manha",
  "experiencia": "Ajudei em uma campanha de adoção.",
  "motivacao": "Quero contribuir com o projeto."
}
```

Disponibilidades aceitas:

- `manha`
- `tarde`
- `noite`
- `finais-de-semana`

Resposta `201`:

```json
{
  "sucesso": true,
  "data": {
    "id": 1,
    "nome": "Nome completo",
    "email": "email@exemplo.com",
    "criado_em": "2026-06-20T12:00:00.000Z"
  }
}
```

Erros esperados:

- `400` indica campos obrigatórios ausentes, idade menor que 16 ou disponibilidade inválida.
- `409` indica e-mail já cadastrado.

A inscrição começa com status `pendente`. Experiência, motivação e área são opcionais.

### Listar voluntários

```http
GET /api/voluntarios
Authorization: Bearer token-admin
```

Resposta `200` com os voluntários em ordem decrescente de inscrição, incluindo `status`, `experiencia`, `motivacao`, `area`, `horarios` e `tarefas`.

Erro esperado:

- `401`: token administrativo ausente ou inválido.

### Atualizar inscrição

```http
PATCH /api/voluntarios/:id
Authorization: Bearer token-admin
Content-Type: application/json
```

```json
{
  "status": "aprovado",
  "horarios": "Seg: 07:00 às 08:30\nQua: 07:00 às 09:00",
  "tarefas": "Organizar os materiais."
}
```

Os status são `pendente`, `aprovado` e `negado`. Use `aprovado` também para reaprovar uma inscrição ou alterar horários e tarefas. Campos omitidos mantêm seus valores e uma string vazia limpa o campo. Informe um turno por dia. A resposta `200` inclui a inscrição atualizada e os horários como objetos com `dia`, `inicio` e `fim`.

### Remover inscrição

```http
DELETE /api/voluntarios/:id
Authorization: Bearer token-admin
```

A resposta `204` confirma a remoção. A atualização e a remoção retornam `404` para um ID inexistente. O status da inscrição e sua remoção se aplicam ao cadastro de voluntariado no PostgreSQL.

## Rotas De Prestação De Contas

### Listar contas

```http
GET /api/contas
```

Resposta `200` com as movimentações em ordem decrescente de data. Envie o access token de um administrador para incluir o campo `observacoes`. A consulta pública mantém o resumo financeiro.

### Criar conta

```http
POST /api/contas
Authorization: Bearer token-admin
Content-Type: application/json
```

```json
{
  "tipo": "entrada",
  "descricao": "Doação recebida",
  "valor": 100.5,
  "data": "2026-06-20",
  "observacoes": "Conferido com o comprovante."
}
```

Erros esperados:

- `400`: tipo, descrição, valor, data ou observações inválidos.
- `401`: token administrativo ausente ou inválido.

### Deletar conta

```http
DELETE /api/contas/:id
Authorization: Bearer token-admin
```

Erros esperados:

- `401`: token administrativo ausente ou inválido.
- `404`: conta não encontrada.

## Rotas De Doações

### Obter dados de doação

```http
GET /api/doacoes
```

Resposta `200`: retorna chave PIX, favorecido, banco, agência, conta, instituição e observação de transferência.

### Salvar dados de doação

```http
PUT /api/doacoes
Authorization: Bearer token-admin
Content-Type: application/json
```

```json
{
  "pixChave": "pix@exemplo.com",
  "pixFavorecido": "Pelu&Cia",
  "banco": "Banco Exemplo",
  "agencia": "0001",
  "conta": "12345-6",
  "instituicao": "Projeto Pelu&Cia",
  "observacaoTransferencia": "Envie o comprovante para confirmação."
}
```

Erros esperados:

- `400`: campos obrigatórios ausentes.
- `401`: token administrativo ausente ou inválido.
