import {
  atualizarInscricao,
  criarVoluntario,
  listarVoluntarios,
  obterInscricaoDaConta,
  removerVoluntario,
  salvarContatoDaConta,
  salvarHorarioDaConta,
} from "../repositories/voluntarios.repository.js";
import { validarDataCalendario, validarIdNumerico } from "../utils/validations.js";

const diasDaSemana = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const normalizarDia = (dia) => dia.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

function validarDadosVoluntario(dados) {
  const { nome, email, telefone, instagram, idade, disponibilidade, experiencia = "", motivacao = "", area = "" } = dados ?? {};

  if ([nome, email, telefone, instagram].some((valor) => typeof valor !== "string" || !valor.trim()) ||
      !idade || !disponibilidade) {
    throw { status: 400, message: "Todos os campos são obrigatórios." };
  }
  if (!emailVoluntariadoValido(email.trim())) {
    throw { status: 400, message: "Informe um e-mail válido para receber o resultado da inscrição." };
  }

  const usuarioInstagram = instagram.trim().replace(/^@/, "");
  if (!/^[a-zA-Z0-9._]{1,30}$/.test(usuarioInstagram) || usuarioInstagram.endsWith(".")) {
    throw { status: 400, message: "Informe um usuário válido do Instagram, com até 30 caracteres." };
  }

  const idadeNum = Number(idade);

  if (!Number.isInteger(idadeNum) || idadeNum < 16 || idadeNum > 2147483647) {
    throw { status: 400, message: "Idade mínima é 16 anos." };
  }

  const disponibilidades = ["manha", "tarde", "noite", "finais-de-semana"];

  if (!disponibilidades.includes(disponibilidade)) {
    throw { status: 400, message: "Disponibilidade inválida." };
  }

  if ([experiencia, motivacao, area].some((valor) => typeof valor !== "string")) {
    throw { status: 400, message: "Experiência, motivação e área devem ser textos." };
  }
  if ([nome, email, area].some((valor) => valor.trim().length > 255) || telefone.trim().length > 20) {
    throw { status: 400, message: "Um dos campos ultrapassa o tamanho permitido." };
  }

  return {
    nome: nome.trim(),
    email: email.trim(),
    telefone: telefone.trim(),
    instagram: `@${usuarioInstagram}`,
    idade: idadeNum,
    disponibilidade,
    experiencia: experiencia.trim(),
    motivacao: motivacao.trim(),
    area: area.trim(),
  };
}

export function emailVoluntariadoValido(email) {
  return /^[^\s@<>,;:"()[\]\\]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email);
}

export async function cadastrarVoluntario(dados) {
  const voluntarioValidado = validarDadosVoluntario(dados);
  return await criarVoluntario(voluntarioValidado);
}

export async function obterVoluntarios() {
  return await listarVoluntarios();
}

function validarHorarios(horarios) {
  if (typeof horarios !== "string") {
    throw { status: 400, message: "Informe os horários no formato Seg: 07:00 às 08:30." };
  }

  const diasInformados = new Set();
  return horarios.split("\n").map((linha) => linha.trim()).filter(Boolean).map((linha) => {
    const partes = /^(Seg|Ter|Qua|Qui|Sex|Sáb|Sab|Dom):\s*((?:[01]\d|2[0-3]):[0-5]\d)\s*(?:às|as|–|-)\s*((?:[01]\d|2[0-3]):[0-5]\d)$/i.exec(linha);
    if (!partes) {
      throw { status: 400, message: "Use um horário por linha no formato Seg: 07:00 às 08:30." };
    }
    const [, diaInformado, inicio, fim] = partes;
    const dia = diasDaSemana.find((valor) => normalizarDia(valor) === normalizarDia(diaInformado));
    if (diasInformados.has(dia) || inicio >= fim) {
      throw { status: 400, message: "Informe um turno por dia, com o fim posterior ao início." };
    }
    diasInformados.add(dia);
    return { dia, inicio, fim };
  });
}

export async function salvarInscricao(id, dados) {
  const idNumerico = validarIdNumerico(id, "voluntário");
  const { status, horarios, tarefas, codigoConta } = dados ?? {};
  if (!["pendente", "aprovado", "negado"].includes(status)) {
    throw { status: 400, message: "Status da inscrição inválido." };
  }
  if (status !== "aprovado" && (horarios !== undefined || tarefas !== undefined)) {
    throw { status: 400, message: "Horários e tarefas podem ser atribuídos a inscrições aprovadas." };
  }
  if (tarefas !== undefined && typeof tarefas !== "string") {
    throw { status: 400, message: "Tarefas devem ser um texto." };
  }
  if (codigoConta !== undefined && (status !== "aprovado" ||
      typeof codigoConta !== "string" || !/^[a-z0-9_.:-]{1,255}$/i.test(codigoConta))) {
    throw { status: 400, message: "Confira o código de uma conta de voluntário antes de vinculá-la." };
  }

  let inscricao;
  try {
    inscricao = await atualizarInscricao(idNumerico, {
      status,
      horarios: horarios === undefined ? undefined : validarHorarios(horarios),
      tarefas: tarefas?.trim(),
      codigoConta,
    });
  } catch (error) {
    if (error.code === "23505" && error.constraint === "voluntarios_keycloak_sub_idx") {
      throw { status: 409, message: "Esta conta já está vinculada a outra inscrição." };
    }
    throw error;
  }
  if (!inscricao && codigoConta) {
    throw { status: 409, message: "Não foi possível vincular esta inscrição. Atualize a lista e confira o vínculo." };
  }
  if (!inscricao) throw { status: 404, message: "Inscrição não encontrada." };
  return inscricao;
}

export async function excluirInscricao(id) {
  const idNumerico = validarIdNumerico(id, "voluntário");
  if (!(await removerVoluntario(idNumerico))) {
    throw { status: 404, message: "Inscrição não encontrada." };
  }
}

function montarPerfilVoluntario(conta, inscricao) {
  const aprovado = inscricao?.status === "aprovado";
  return {
    id: conta.sub,
    nome: inscricao?.nome || conta.name || conta.preferred_username || "Voluntário",
    email: inscricao?.email_contato || conta.email || "",
    telefone: inscricao?.telefone || "",
    status: inscricao?.status ?? null,
    horarios: aprovado ? inscricao.horarios : [],
    tarefas: aprovado ? inscricao.tarefas : "",
  };
}

async function buscarInscricaoDaConta(conta) {
  const email = conta.email_verified === true && typeof conta.email === "string" ? conta.email.trim() : null;
  return obterInscricaoDaConta(conta.sub, email);
}

export async function obterPerfilVoluntario(conta) {
  return montarPerfilVoluntario(conta, await buscarInscricaoDaConta(conta));
}

export async function atualizarContatoVoluntario(conta, dados) {
  if (!dados || Object.keys(dados).some((campo) => !["nome", "email", "telefone"].includes(campo))) {
    throw { status: 400, message: "Informe apenas nome, e-mail de contato e telefone." };
  }
  const { nome, email, telefone } = dados;
  if (typeof nome !== "string" || !nome.trim() || nome.trim().length > 255) {
    throw { status: 400, message: "Informe um nome válido." };
  }
  if (typeof email !== "string" || email.trim().length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    throw { status: 400, message: "Informe um e-mail de contato válido." };
  }
  const numero = typeof telefone === "string" ? telefone.trim().replace(/[\s()+.-]/g, "") : "";
  if (!/^(?:55)?\d{10,11}$/.test(numero)) {
    throw { status: 400, message: "Informe um telefone com DDD." };
  }
  if (!(await buscarInscricaoDaConta(conta))) {
    throw { status: 403, message: "Vincule sua conta a uma inscrição antes de alterar seus dados de contato." };
  }
  const inscricao = await salvarContatoDaConta(conta.sub, { nome: nome.trim(), email: email.trim(), telefone: numero });
  if (!inscricao) {
    throw { status: 403, message: "Sua conta deixou de estar vinculada à inscrição." };
  }
  return montarPerfilVoluntario(conta, inscricao);
}

export async function atualizarHorarioVoluntario(conta, dados) {
  if (!dados || typeof dados !== "object" || Object.keys(dados).some((campo) =>
    !["data", "turno", "inicio", "fim", "previousDay"].includes(campo))) {
    throw { status: 400, message: "Informe apenas os dados do horário." };
  }

  const { data, turno, inicio, fim, previousDay } = dados;
  const dataValidada = validarDataCalendario(data);
  const horaValida = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (typeof inicio !== "string" || typeof fim !== "string" ||
      !horaValida.test(inicio) || !horaValida.test(fim) || inicio >= fim) {
    throw { status: 400, message: "Informe horários válidos, com o fim posterior ao início." };
  }
  if (!["manha", "tarde", "noite"].includes(turno)) {
    throw { status: 400, message: "Informe um turno válido." };
  }
  if (previousDay !== undefined && !diasDaSemana.includes(previousDay)) {
    throw { status: 400, message: "Dia anterior inválido." };
  }

  const inscricao = await buscarInscricaoDaConta(conta);
  if (inscricao?.status !== "aprovado") {
    throw { status: 403, message: "Para editar horários, sua conta precisa estar vinculada a uma inscrição aprovada." };
  }
  const dia = diasDaSemana[(new Date(dataValidada).getUTCDay() + 6) % 7];
  const atualizada = await salvarHorarioDaConta(conta.sub, { dia, data: dataValidada, turno, inicio, fim }, previousDay);
  if (!atualizada) {
    throw { status: 403, message: "A inscrição deixou de estar aprovada. Recarregue a página." };
  }
  return montarPerfilVoluntario(conta, atualizada);
}
