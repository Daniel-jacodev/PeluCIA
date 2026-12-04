export async function createSchema(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS voluntarios (
      id SERIAL PRIMARY KEY,
      nome VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      telefone VARCHAR(20) NOT NULL,
      idade INTEGER CHECK (idade >= 16),
      disponibilidade VARCHAR(50) NOT NULL,
      instagram VARCHAR(255),
      profissao VARCHAR(255),
      endereco TEXT,
      experiencia TEXT,
      motivacao TEXT,
      termos BOOLEAN NOT NULL DEFAULT FALSE,
      criado_em TIMESTAMP DEFAULT NOW()
    )
  `);

  await pool.query(`
    ALTER TABLE voluntarios
    DROP COLUMN IF EXISTS cpf;
  `);

  await pool.query(`
    ALTER TABLE voluntarios
    ALTER COLUMN idade DROP NOT NULL
  `);

  await pool.query(`
    ALTER TABLE voluntarios
    ADD COLUMN IF NOT EXISTS instagram VARCHAR(255),
    ADD COLUMN IF NOT EXISTS profissao VARCHAR(255),
    ADD COLUMN IF NOT EXISTS endereco TEXT,
    ADD COLUMN IF NOT EXISTS experiencia TEXT,
    ADD COLUMN IF NOT EXISTS motivacao TEXT,
    ADD COLUMN IF NOT EXISTS termos BOOLEAN NOT NULL DEFAULT FALSE
  `);

  await pool.query(`
    ALTER TABLE voluntarios
      ADD COLUMN IF NOT EXISTS status VARCHAR(10) NOT NULL DEFAULT 'pendente'
        CHECK (status IN ('pendente', 'aprovado', 'negado')),
      ADD COLUMN IF NOT EXISTS experiencia TEXT NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS motivacao TEXT NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS area VARCHAR(255) NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS horarios JSONB NOT NULL DEFAULT '[]'::jsonb,
      ADD COLUMN IF NOT EXISTS tarefas TEXT NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS email_contato VARCHAR(255),
      ADD COLUMN IF NOT EXISTS instagram VARCHAR(31),
      ADD COLUMN IF NOT EXISTS keycloak_sub TEXT,
      ADD COLUMN IF NOT EXISTS chave_provisionamento UUID NOT NULL DEFAULT gen_random_uuid()
  `);

  await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS voluntarios_keycloak_sub_idx
      ON voluntarios (keycloak_sub)
      WHERE keycloak_sub IS NOT NULL
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS voluntariado_emails (
      id BIGSERIAL PRIMARY KEY,
      inscricao_id INTEGER NOT NULL REFERENCES voluntarios(id) ON DELETE CASCADE,
      decisao VARCHAR(10) NOT NULL CHECK (decisao IN ('aprovado', 'negado')),
      tentativas INTEGER NOT NULL DEFAULT 0,
      tentar_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      enviado_em TIMESTAMPTZ,
      cancelado_em TIMESTAMPTZ
    )
  `);
  await pool.query(`
    CREATE INDEX IF NOT EXISTS voluntariado_emails_inscricao_idx
      ON voluntariado_emails (inscricao_id, id DESC)
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS noticias (
      id SERIAL PRIMARY KEY,
      titulo VARCHAR(255) NOT NULL UNIQUE,
      titulo_destaque TEXT,
      foto TEXT NOT NULL,
      resumo TEXT NOT NULL,
      noticia TEXT NOT NULL,
      data DATE NOT NULL,
      tipo VARCHAR(80) NOT NULL,
      criado_em TIMESTAMP DEFAULT NOW()
    )
  `);

  await pool.query(`
    ALTER TABLE noticias
      ALTER COLUMN foto TYPE TEXT,
      ADD COLUMN IF NOT EXISTS titulo_destaque TEXT,
      ADD COLUMN IF NOT EXISTS autor VARCHAR(255)
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS contas_prestacao (
      id SERIAL PRIMARY KEY,
      tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('entrada', 'saida')),
      descricao TEXT NOT NULL,
      valor NUMERIC(12, 2) NOT NULL CHECK (valor > 0),
      data DATE NOT NULL,
      criado_em TIMESTAMP DEFAULT NOW()
    )
  `);

  await pool.query(`
    ALTER TABLE contas_prestacao
    ADD COLUMN IF NOT EXISTS observacoes TEXT NOT NULL DEFAULT ''
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS configuracoes_doacao (
      id INTEGER PRIMARY KEY,
      pix_chave TEXT NOT NULL DEFAULT '',
      pix_favorecido TEXT NOT NULL DEFAULT '',
      banco VARCHAR(255) NOT NULL DEFAULT '',
      agencia VARCHAR(100) NOT NULL DEFAULT '',
      conta VARCHAR(100) NOT NULL DEFAULT '',
      instituicao TEXT NOT NULL DEFAULT '',
      observacao_transferencia TEXT NOT NULL DEFAULT ''
    )
  `);

  await pool.query(`
    ALTER TABLE configuracoes_doacao
    DROP COLUMN IF EXISTS pix_link
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS mensagens_contato (
      id SERIAL PRIMARY KEY,
      nome VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      mensagem TEXT NOT NULL,
      criado_em TIMESTAMP DEFAULT NOW()
    )
  `);

  await pool.query(`
    ALTER TABLE mensagens_contato
    ADD COLUMN IF NOT EXISTS assunto VARCHAR(200) NOT NULL DEFAULT ''
  `);
}
