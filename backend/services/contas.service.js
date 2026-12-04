import {
  criarContaPrestacao,
  deletarContaPrestacao,
  listarContasPrestacao,
} from '../repositories/contas.repository.js';
import { validarDataCalendario, validarIdNumerico } from '../utils/validations.js';

function normalizarValor(valor) {
  if (typeof valor === 'string') {
    return Number(valor.replace(',', '.'));
  }

  return typeof valor === 'number' ? valor : NaN;
}

function validarContaPrestacao(dados) {
  const { tipo, descricao, valor, data, observacoes = '' } = dados ?? {};
  if (!tipo || typeof descricao !== 'string' || !descricao.trim() || valor == null || !data) {
    throw { status: 400, message: 'Todos os campos da conta são obrigatórios.' };
  }

  if (!['entrada', 'saida'].includes(tipo)) {
    throw { status: 400, message: 'Tipo de conta inválido.' };
  }

  const valorNumerico = normalizarValor(valor);

  if (!Number.isFinite(valorNumerico) || valorNumerico < 0.005 || valorNumerico >= 9999999999.995) {
    throw { status: 400, message: 'Valor inválido.' };
  }

  if (typeof observacoes !== 'string') {
    throw { status: 400, message: 'Observações inválidas.' };
  }

  return {
    tipo,
    descricao: descricao.trim(),
    valor: valorNumerico,
    data: validarDataCalendario(data),
    observacoes: observacoes.trim(),
  };
}

export async function cadastrarContaPrestacao(dados) {
  const contaValidada = validarContaPrestacao(dados);
  return await criarContaPrestacao(contaValidada);
}

export async function obterContasPrestacao(incluirObservacoes) {
  return await listarContasPrestacao(incluirObservacoes);
}

export async function removerContaPrestacao(id) {
  const idNumerico = validarIdNumerico(id, 'conta');
  const contaFoiRemovida = await deletarContaPrestacao(idNumerico);

  if (!contaFoiRemovida) {
    throw { status: 404, message: 'Conta não encontrada.' };
  }
}
