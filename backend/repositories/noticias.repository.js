import pool from "../config/db.js";

const camposNoticia = 'id, titulo, titulo_destaque, foto, resumo, noticia, data, tipo, autor, criado_em';

export async function criarNoticia(dados) {
  const { titulo, foto, resumo, noticia, data, tipo, autor } = dados;
   const result = await pool.query(
    `INSERT INTO noticias (titulo, foto, resumo, noticia, data, tipo, autor)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING ${camposNoticia}`,
    [titulo, foto, resumo, noticia, data, tipo, autor],
  );

  return result.rows[0];
}

export async function atualizarNoticia(id, dados) {
  const { titulo, foto, resumo, noticia, data, tipo, autor } = dados;
  const result = await pool.query(
    `UPDATE noticias
     SET titulo = $1, foto = $2, resumo = $3, noticia = $4, data = $5, tipo = $6,
         autor = COALESCE($7, autor)
     WHERE id = $8
     RETURNING ${camposNoticia}`,
    [titulo, foto, resumo, noticia, data, tipo, autor, id],
  );
  return result.rows[0];
}

export async function listarNoticias() {
  const result = await pool.query(
    `SELECT ${camposNoticia}
     FROM noticias
     ORDER BY data DESC, id DESC`,
  );

  return result.rows;
}

export async function deletarNoticia(id) {
  const result = await pool.query(
    `DELETE FROM noticias
     WHERE id = $1
     RETURNING id`,
    [id],
  );

  return result.rowCount > 0;
}
