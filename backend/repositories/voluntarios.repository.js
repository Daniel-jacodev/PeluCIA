import pool from '../config/db.js';

const camposAdministrativos = `id, nome, COALESCE(email_contato, email) AS email, telefone, instagram, disponibilidade, criado_em,
  status, experiencia, motivacao, area, horarios, tarefas, keycloak_sub IS NOT NULL AS conta_vinculada`;
const camposPerfil = 'nome, email_contato, telefone, status, horarios, tarefas';

export async function criarVoluntario(dados) {
  const { nome, email, telefone, instagram, idade, disponibilidade, experiencia, motivacao, area } = dados;
  const result = await pool.query(
    `INSERT INTO voluntarios (nome, email, telefone, instagram, idade, disponibilidade, experiencia, motivacao, area)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id, nome, email, telefone, idade, disponibilidade, criado_em`,
    [nome, email, telefone, instagram, idade, disponibilidade, experiencia, motivacao, area]
  );
  return result.rows[0];
}

export async function atualizarInscricao(id, { status, horarios, tarefas, codigoConta }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows: [anterior] } = await client.query(
      'SELECT status FROM voluntarios WHERE id = $1 FOR UPDATE', [id]
    );
    const { rows: [atualizada] } = await client.query(
      `UPDATE voluntarios
       SET status = $2, horarios = COALESCE($3::jsonb, horarios), tarefas = COALESCE($4, tarefas),
           keycloak_sub = COALESCE(keycloak_sub, $5)
       WHERE id = $1 AND ($5::text IS NULL OR keycloak_sub IS NULL OR keycloak_sub = $5)
       RETURNING ${camposAdministrativos}`,
      [id, status, horarios === undefined ? null : JSON.stringify(horarios), tarefas, codigoConta]
    );
    if (atualizada && status !== anterior.status) {
      await client.query(
        `UPDATE voluntariado_emails SET cancelado_em = NOW()
         WHERE inscricao_id = $1 AND enviado_em IS NULL AND cancelado_em IS NULL`, [id]
      );
      if (status !== 'pendente') {
        await client.query(
          'INSERT INTO voluntariado_emails (inscricao_id, decisao) VALUES ($1, $2)', [id, status]
        );
        atualizada.notificacao_email = 'pendente';
      }
    }
    await client.query('COMMIT');
    return atualizada;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function removerVoluntario(id) {
  const result = await pool.query('DELETE FROM voluntarios WHERE id = $1', [id]);
  return result.rowCount > 0;
}

export async function listarVoluntarios() {
  const result = await pool.query(
    `SELECT ${camposAdministrativos}, (
       SELECT CASE WHEN envio.enviado_em IS NOT NULL THEN 'enviado'
                   WHEN envio.tentativas > 0 THEN 'tentando'
                   ELSE 'pendente' END
       FROM voluntariado_emails envio
       WHERE envio.inscricao_id = voluntarios.id AND envio.decisao = voluntarios.status
         AND envio.cancelado_em IS NULL
       ORDER BY envio.id DESC LIMIT 1
     ) AS notificacao_email
     FROM voluntarios ORDER BY criado_em DESC, id DESC`
  );
  return result.rows;
}

async function buscarPorConta(sub) {
  const { rows } = await pool.query(
    `SELECT ${camposPerfil} FROM voluntarios WHERE keycloak_sub = $1`,
    [sub]
  );
  return rows[0] ?? null;
}

export async function obterInscricaoDaConta(sub, emailVerificado) {
  const vinculada = await buscarPorConta(sub);
  if (vinculada || !emailVerificado) return vinculada;

  try {
    const { rows } = await pool.query(
      `UPDATE voluntarios
       SET keycloak_sub = $1
       WHERE id = (
         SELECT MIN(id) FROM voluntarios
         WHERE lower(email) = lower($2)
         HAVING COUNT(*) = 1
       )
         AND (keycloak_sub IS NULL OR keycloak_sub = $1)
       RETURNING ${camposPerfil}`,
      [sub, emailVerificado]
    );
    return rows[0] ?? null;
  } catch (error) {
    if (error.code === '23505' && error.constraint === 'voluntarios_keycloak_sub_idx') {
      return buscarPorConta(sub);
    }
    throw error;
  }
}

export async function salvarHorarioDaConta(sub, horario, diaAnterior) {
  const { rows } = await pool.query(
    `UPDATE voluntarios
     SET horarios = COALESCE((
       SELECT jsonb_agg(turno)
       FROM jsonb_array_elements(horarios) AS turno
       WHERE turno->>'dia' NOT IN ($2, $3)
     ), '[]'::jsonb) || jsonb_build_array($4::jsonb)
     WHERE keycloak_sub = $1 AND status = 'aprovado'
     RETURNING ${camposPerfil}`,
    [sub, horario.dia, diaAnterior ?? horario.dia, JSON.stringify(horario)]
  );
  return rows[0] ?? null;
}

export async function salvarContatoDaConta(sub, { nome, email, telefone }) {
  const { rows } = await pool.query(
    `UPDATE voluntarios SET nome = $2, email_contato = $3, telefone = $4
     WHERE keycloak_sub = $1
     RETURNING ${camposPerfil}`,
    [sub, nome, email, telefone]
  );
  return rows[0] ?? null;
}
