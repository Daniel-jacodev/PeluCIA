import {
  criarMensagemContato,
  listarMensagensContato,
  removerMensagemContato as removerMensagemContatoDoRepositorio,
} from '../repositories/contato.repository.js';
import { validarIdNumerico } from '../utils/validations.js';

function limpar(valor) {
  return String(valor ?? '').trim();
}

export async function enviarMensagemContato(dados = {}) {
  const nome = limpar(dados.nome);
  const email = limpar(dados.email);
  const mensagem = limpar(dados.mensagem);
  const assunto = limpar(dados.assunto);

  if (!nome || !email || !mensagem) {
    throw { status: 400, message: 'Todos os campos do contato são obrigatórios.' };
  }

  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (!emailValido) {
    throw { status: 400, message: 'E-mail inválido.' };
  }

  if (assunto.length > 200 || /[\r\n]/.test(assunto)) {
    throw { status: 400, message: 'O assunto deve ocupar uma linha de até 200 caracteres.' };
  }
  return await criarMensagemContato({ nome, email, assunto, mensagem });
}

export async function obterMensagensContato() {
  return await listarMensagensContato();
}

export async function removerMensagemContato(id) {
  const idNumerico = validarIdNumerico(id, 'mensagem');
  const removida = await removerMensagemContatoDoRepositorio(idNumerico);
  if (!removida) throw { status: 404, message: 'Mensagem não encontrada.' };
}
