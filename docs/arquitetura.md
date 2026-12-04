# Arquitetura do Sistema Pelu&Cia

## Visão geral

O Pelu&Cia é um sistema web dividido em duas camadas principais:

- `frontend`: SPA em Vite com JavaScript vanilla, roteamento no cliente e consumo de API por `fetch`.
- `backend`: API Node.js + Express com PostgreSQL, organizada em camadas de rota, controller, service e repository.

O sistema centraliza comunicação institucional do projeto social, notícias, contato, voluntariado e prestação de contas.

## Stack

### Frontend

- Vite
- JavaScript ES Modules
- HTML único em `index.html`
- CSS por domínio/página
- Roteamento manual com `history.pushState`

### Backend

- Node.js
- Express 5
- `pg`
- `dotenv`
- `cors`

### Infra local

- PostgreSQL 16 em Docker

## Estrutura

```txt
Pelu-Cia/
├── backend/
│   ├── app.js
│   ├── index.js
│   ├── config/
│   ├── controllers/
│   ├── database/
│   ├── middlewares/
│   ├── repositories/
│   ├── routes/
│   ├── services/
│   └── utils/
├── public/
├── src/
│   ├── css/
│   └── js/
├── docs/
├── index.html
├── package.json
└── docker-compose.yml
```

## Frontend

O frontend é uma SPA simples. `src/main.js` carrega a rota atual, monta cabeçalho e rodapé e executa o `afterRender` da página.

### Rotas

- `/` e `/index.html`: home
- `/ajudar`: doações e prestação de contas pública
- `/noticias`: notícias
- `/sobre`: apresentação institucional
- `/voluntario`: inscrição de voluntário
- `/login`: login administrativo
- `/admin`: painel administrativo
- `/admin/noticias`: gestão de notícias
- `/admin/contas`: prestação de contas administrativa
- `/admin/voluntarios`: gestão de voluntários
- `/area-voluntario`: perfil, horários e responsabilidades do voluntário
- `/admin-noticias`: redirecionamento para `/admin/noticias`, com proteção de acesso

### Fluxo do cliente

```mermaid
flowchart LR
  A[index.html] --> B[src/main.js]
  B --> C[Header]
  B --> D[Render da rota]
  B --> E[Footer]
  D --> F[Home]
  D --> G[Ajudar]
  D --> H[Noticias]
  D --> I[Sobre]
  D --> J[Voluntario]
  D --> K[Login]
  D --> L[Admin]
```

### Páginas dinâmicas

- `home.js`: carrega notícias e salva mensagem de contato.
- `noticias.js`: busca notícias, destaca a principal e abre modal.
- `ajudar.js`: busca configuração de doação e contas lançadas no banco.
- `voluntario.js`: envia cadastro de voluntário.
- `adminDashboard.js`, `admin/` e `areaVoluntario.js`: interfaces administrativas atuais e área do voluntário. As ferramentas antigas de mensagens recebidas, configuração de doação e cadastro manual foram descontinuadas. Ver `frontend/PROGRESSO.md` para acesso local, validações e integrações pendentes.

## Backend

O backend expõe uma API REST simples.

```mermaid
flowchart LR
  A[HTTP Request] --> B[Routes]
  B --> C[Controllers]
  C --> D[Services]
  D --> E[Repositories]
  E --> F[(PostgreSQL)]
```

### Bootstrap

`backend/index.js`:

1. carrega `.env`
2. chama `initDatabase()`
3. cria ou atualiza o schema
4. aplica o seed de notícias apenas quando a tabela é criada
5. sobe o servidor

`backend/app.js`:

- habilita `cors`
- habilita JSON até `5mb`
- serve `public/`
- registra rotas da API

## Rotas

### Autenticação

- O cliente público `pelucia-web` autentica no realm `pelucia` do Keycloak com Authorization Code e PKCE S256. O frontend mantém os tokens em memória.
- A API valida access tokens assinados pelo realm para a audiência `pelucia-api`. As operações administrativas exigem `admin`. O endpoint `GET /api/voluntarios/me` exige `voluntario` e devolve a identidade do titular do token.

### Notícias

- `GET /api/noticias`
- `POST /api/noticias`
- `PUT /api/noticias/:id`
- `DELETE /api/noticias/:id`

A listagem é pública. Criar, editar e excluir exigem o papel `admin`.

### Contas de prestação

- `GET /api/contas`
- `POST /api/contas`
- `DELETE /api/contas/:id`

A leitura pública alimenta a página `Ajudar`. O papel `admin` permite consultar observações, criar e excluir lançamentos.

### Configuração de doação

- `GET /api/doacoes`
- `PUT /api/doacoes`

Guarda chave PIX, favorecido e dados de transferência exibidos na página pública.

### Contato

- `POST /api/contato`
- `GET /api/contato`

Recebe nome, e-mail e mensagem da home e salva no banco. A listagem é protegida por admin.

### Voluntariado

- `POST /api/voluntarios`
- `POST /api/voluntarios/admin`
- `GET /api/voluntarios`
- `PATCH /api/voluntarios/:id`
- `DELETE /api/voluntarios/:id`

O fluxo público salva a inscrição como pendente. A gestão de status, horários, tarefas e remoção exige o papel `admin`.

## Banco de dados

### `noticias`

Armazena notícias públicas do projeto.

Campos principais:

- `titulo`
- `foto`
- `resumo`
- `noticia`
- `data`
- `tipo`
- `autor`
- `criado_em`

### `voluntarios`

Armazena inscrições de voluntariado.

Campos principais:

- `nome`
- `email`
- `telefone`
- `idade`
- `disponibilidade`
- `criado_em`

### `mensagens_contato`

Armazena mensagens recebidas pelo formulário de contato da home.

Campos principais:

- `nome`
- `email`
- `mensagem`
- `criado_em`

### `contas_prestacao`

Armazena entradas e saídas da prestação de contas.

Campos principais:

- `tipo`
- `descricao`
- `valor`
- `data`
- `criado_em`

### `configuracoes_doacao`

Armazena as informações exibidas na aba pública `Ajudar`.

Campos principais:

- `pix_chave`
- `pix_favorecido`
- `banco`
- `agencia`
- `conta`
- `instituicao`
- `observacao_transferencia`

## Integrações

### Notícias

O frontend consome `GET /api/noticias` e a home mostra as 3 mais recentes. A página de notícias mostra o destaque principal, lista os demais cards e abre o conteúdo completo em modal.

### Contato

A home envia a mensagem para `POST /api/contato`. O backend valida nome, e-mail e mensagem e salva o conteúdo em `mensagens_contato`.

### Voluntariado

O formulário público envia `POST /api/voluntarios`. O backend valida CPF, idade mínima e disponibilidade e salva a inscrição no banco.

### Prestação de contas

A aba `Ajudar` busca contas em `GET /api/contas`, calcula saldo e mostra histórico real.

### Doações

A aba `Ajudar` busca `GET /api/doacoes` para renderizar chave PIX e dados bancários. O painel admin salva essas informações em `PUT /api/doacoes`.

### Admin

O login gera token em memória do navegador via `localStorage`. O painel administrativo unificado usa esse token para publicar notícias, lançar contas, salvar dados de doação, consultar voluntários e ler mensagens de contato.

## Seed e inicialização

Ao iniciar o backend:

- as tabelas são criadas se não existirem
- notícias iniciais são inseridas sem duplicar títulos
- a configuração de doação pode ser criada/atualizada no painel admin

## Limitações atuais

- não existe upload multipart real para imagens de notícia; o admin usa `base64` no formulário atual
- a área pública de parceiros ainda é estática
- mensagens de contato são persistidas, mas ainda não possuem exclusão ou marcação de leitura
- não há módulo de adoção ou relatório financeiro avançado

## Resumo

A arquitetura atual é simples e funcional: frontend SPA, API Express em camadas e PostgreSQL como base de dados. As integrações principais já estão ligadas ao sistema real, incluindo notícias, contato, voluntariado, prestação de contas e dados de doação.
