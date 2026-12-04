import pool from '../config/db.js';

const camposMensagem = 'id, nome, email, assunto, mensagem, criado_em';

export async function criarMensagemContato(dados) {
  const { nome, email, assunto, mensagem } = dados;
  const result = await pool.query(
    `INSERT INTO mensagens_contato (nome, email, assunto, mensagem)
     VALUES ($1, $2, $3, $4)
     RETURNING ${camposMensagem}`,
    [nome, email, assunto, mensagem],
  );

  return result.rows[0];
}

export async function listarMensagensContato() {
  const result = await pool.query(
    `SELECT ${camposMensagem}
     FROM mensagens_contato
     ORDER BY criado_em DESC, id DESC`,
  );

  return result.rows;
}

export async function removerMensagemContato(id) {
  const result = await pool.query('DELETE FROM mensagens_contato WHERE id = $1', [id]);
  return result.rowCount > 0;
}
