import { configurarBotaoCopiarPix } from "./actions.js";
import {
  renderizarHistorico,
  renderizarPix,
  renderizarResumo,
  renderizarTransferencia,
  atualizarSaldoDestaque,
} from "./renderers.js";
import { API_CONTAS_URL, API_DOACOES_URL } from "./shared.js";

const CONTAS_EXEMPLO = [
  {
    tipo: "entrada",
    descricao: "Primeiros custos de tratamento",
    valor: 2456.67,
    data: "2026-04-05",
  },
  {
    tipo: "saida",
    descricao: "Clínica veterinária",
    valor: 2332.80,
    data: "2026-04-03",
  },
  {
    tipo: "saida",
    descricao: "Pet shop",
    valor: 123.98,
    data: "2026-04-01",
  },
];

const RESUMO_EXEMPLO = {
  entradas: 800,
  saidas: 593.79,
  saldo: 977.21,
};

function calcularResumo(contas) {
  return contas.reduce(
    (acc, conta) => {
      const valor = Number(conta.valor);

      if (conta.tipo === "entrada") {
        acc.entradas += valor;
      } else {
        acc.saidas += valor;
      }

      acc.saldo = acc.entradas - acc.saidas;
      return acc;
    },
    { entradas: 0, saidas: 0, saldo: 0 }
  );
}

export async function carregarDadosAjudar() {
  const resumoContainer = document.getElementById("resumoContasPublico");
  const historicoContainer = document.getElementById("historicoContas");
  const pixConteudo = document.querySelector(".conteudo-pix");
  const transferenciaConteudo = document.querySelector(".conteudo-transferencia");

  if (!resumoContainer || !historicoContainer || !pixConteudo || !transferenciaConteudo) {
    return;
  }

  await Promise.all([
    carregarDoacoes(pixConteudo, transferenciaConteudo),
    carregarContas(resumoContainer, historicoContainer),
  ]);
}

async function carregarDoacoes(pixConteudo, transferenciaConteudo) {
  try {
    const resposta = await fetch(API_DOACOES_URL, { cache: "no-store" });
    const resultado = await resposta.json();
    if (!resposta.ok || !resultado.sucesso) {
      throw new Error("Erro ao buscar dados de doação.");
    }
    if (!pixConteudo.isConnected) return;
    pixConteudo.innerHTML = renderizarPix(resultado.data);
    transferenciaConteudo.innerHTML = renderizarTransferencia(resultado.data);
    configurarBotaoCopiarPix();
  } catch {
    if (!pixConteudo.isConnected) return;
    const indisponivel = '<p role="status">Dados de doação indisponíveis. Atualize a página para tentar novamente.</p>';
    pixConteudo.innerHTML = indisponivel;
    transferenciaConteudo.innerHTML = indisponivel;
  }
}

async function carregarContas(resumoContainer, historicoContainer) {
  try {
    const resposta = await fetch(API_CONTAS_URL);
    const resultado = await resposta.json();
    if (!resposta.ok || !resultado.sucesso) {
      throw new Error("Erro ao buscar contas.");
    }
    if (!resumoContainer.isConnected) return;
    const contas = resultado.data;
    const resumo = calcularResumo(contas);
    resumoContainer.innerHTML = renderizarResumo(resumo);
    atualizarSaldoDestaque(resumo, contas);

    if (contas.length === 0) {
      resumoContainer.innerHTML = renderizarResumo(RESUMO_EXEMPLO);
      historicoContainer.innerHTML = renderizarHistorico(CONTAS_EXEMPLO);
      return;
    }

    historicoContainer.innerHTML = renderizarHistorico(contas);
  } catch {
    if (!resumoContainer.isConnected) return;
    resumoContainer.innerHTML = renderizarResumo(RESUMO_EXEMPLO);
    historicoContainer.innerHTML = renderizarHistorico(CONTAS_EXEMPLO);
    const saldoTopo = document.getElementById("saldoAtualCaixa");
    if (saldoTopo) {
      saldoTopo.textContent = "Indisponível";
    }
  }
}
