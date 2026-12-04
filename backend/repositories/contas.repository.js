import pool from '../config/db.js';

const camposPublicos = 'id, tipo, descricao, valor, data, criado_em';

export async function criarContaPrestacao(dados) {
  const { tipo, descricao, valor, data, observacoes } = dados;
  const result = await pool.query(
    `INSERT INTO contas_prestacao (tipo, descricao, valor, data, observacoes)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${camposPublicos}, observacoes`,
    [tipo, descricao, valor, data, observacoes]
  );

  return result.rows[0];
}

export async function listarContasPrestacao(incluirObservacoes = false) {
  const result = await pool.query(
    `SELECT ${camposPublicos}${incluirObservacoes ? ', observacoes' : ''}
     FROM contas_prestacao
     ORDER BY data DESC, id DESC`
  );

  return result.rows;
}

export async function deletarContaPrestacao(id) {
  const result = await pool.query(
    `DELETE FROM contas_prestacao
     WHERE id = $1
     RETURNING id`,
    [id]
  );

  return result.rowCount > 0;
}
