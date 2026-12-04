import {
  atualizarNoticia,
  criarNoticia,
  deletarNoticia,
  listarNoticias,
} from '../repositories/noticias.repository.js';
import { validarDataCalendario, validarIdNumerico } from '../utils/validations.js';

function validarNoticia(dados) {
  const { titulo, foto, resumo, noticia, data, tipo, autor } = dados ?? {};
  const textos = [titulo, foto, resumo, noticia, tipo];
  if (textos.some((valor) => typeof valor !== 'string' || !valor.trim()) || !data) {
    throw { status: 400, message: 'Todos os campos da notícia são obrigatórios.' };
  }

  if (titulo.trim().length > 255 || tipo.trim().length > 80) {
    throw { status: 400, message: 'Título ou categoria excede o tamanho permitido.' };
  }
  if (autor !== undefined && (typeof autor !== 'string' || !autor.trim() || autor.trim().length > 255)) {
    throw { status: 400, message: 'Autor inválido.' };
  }

  return {
    titulo: titulo.trim(),
    foto: foto.trim(),
    resumo: resumo.trim(),
    noticia: noticia.trim(),
    data: validarDataCalendario(data),
    tipo: tipo.trim(),
    autor: autor?.trim() ?? null,
  };
}

export async function obterNoticias() {
  return await listarNoticias();
}

export async function cadastrarNoticia(dados) {
  const noticiaValidada = validarNoticia(dados);
  noticiaValidada.autor ??= 'Equipe PeluCIA';
  return await criarNoticia(noticiaValidada);
}

export async function editarNoticia(id, dados) {
  const idNumerico = validarIdNumerico(id, 'notícia');
  const noticia = await atualizarNoticia(idNumerico, validarNoticia(dados));
  if (!noticia) throw { status: 404, message: 'Notícia não encontrada.' };
  return noticia;
}

export async function removerNoticia(id) {
  const idNumerico = validarIdNumerico(id, 'notícia');
  const noticiaFoiRemovida = await deletarNoticia(idNumerico);

  if (!noticiaFoiRemovida) {
    throw { status: 404, message: 'Notícia não encontrada.' };
  }
}
