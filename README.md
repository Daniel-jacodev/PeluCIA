# Pelu&Cia

Aplicação web com frontend Vite, API Express, PostgreSQL e autenticação Keycloak. Este guia cobre a execução integrada e os testes manuais. Detalhes da API ficam em [backend/README.md](backend/README.md).

## Requisitos

- Node.js 20.19+ ou 22.12+, com npm
- Docker com Docker Compose v2

## Executar e testar

1. Instale as dependências e crie o arquivo de ambiente:

   ```bash
   npm ci
   cp .env.example .env
   ```

   No PowerShell, use `Copy-Item .env.example .env`.

2. Em `.env`, defina senhas para `KC_BOOTSTRAP_ADMIN_PASSWORD` e `KEYCLOAK_APP_ADMIN_PASSWORD`. A importação inicial cria `pelu.ciaqxd@gmail.com` como administrador no realm `pelucia`. A senha do administrador é local e não deve ser enviada ao Git.

3. Inicie PostgreSQL e Keycloak:

   ```bash
   npm run infra:up
   ```

   Aguarde os serviços ficarem saudáveis com `docker compose ps`.

4. Abra dois terminais na raiz do projeto. Inicie a API em um:

   ```bash
   npm run dev:backend
   ```

   Inicie o frontend no outro:

   ```bash
   npm run dev:frontend
   ```

5. Acesse [http://localhost:5173](http://localhost:5173). No login, use a conta administradora criada no realm `pelucia`:

   - E-mail: `pelu.ciaqxd@gmail.com`
   - Senha: o valor de `KEYCLOAK_APP_ADMIN_PASSWORD` no `.env`.

   O realm existente preserva os usuários no volume do Docker. Em um computador novo, configure as duas senhas no `.env` antes de iniciar a infraestrutura para criar a conta.

## O que conferir

- Páginas públicas: início, notícias, ajudar, sobre e inscrição de voluntariado.
- Administração: notícias, prestação de contas, mensagens e inscrições.
- Voluntário: perfil, escala, dados de contato e troca de senha, quando houver uma conta de voluntário no realm.
- API local: abra [http://localhost:3000/api/noticias](http://localhost:3000/api/noticias).
- Build de produção: execute `npm run build`.
- E-mail de aprovação ou recusa: configure SMTP e as variáveis de provisionamento descritas em [backend/README.md](backend/README.md#e-mails-de-voluntariado). Sem essa configuração, a fila de mensagens não é processada.

## Encerrar

Pare os processos da API e do frontend com Ctrl+C e execute:

```bash
npm run infra:down
```

Os volumes do PostgreSQL e do Keycloak são preservados.

## Estrutura

```text
src/                Frontend Vite
backend/            API Express e banco de dados
public/             Imagens e arquivos públicos
infra/keycloak/     Realm e tema de autenticação
docs/               Documentação complementar
```
