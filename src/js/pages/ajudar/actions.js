import { copiarTexto } from "./shared.js";

export function configurarModaisPix() {
  const modalCopiado = document.getElementById("pixCopiadoModal");
  const modalDetalhes = document.getElementById("pixDetalhesModal");
  const botaoDoar = document.querySelector("[data-abrir-modal-pix]");

  botaoDoar?.addEventListener("click", () => {
    modalDetalhes?.showModal();
  });

  document.querySelectorAll("[data-fechar-modal-pix]").forEach((botao) => {
    botao.addEventListener("click", () => {
      botao.closest("dialog")?.close();
    });
  });

  [modalCopiado, modalDetalhes].forEach((modal) => {
    modal?.addEventListener("click", (event) => {
      if (event.target === modal) {
        modal.close();
      }
    });
  });
}

export function configurarBotaoCopiarPix() {
  document.getElementById("copiarPixButton")?.addEventListener("click", async (event) => {
    const botao = event.currentTarget;
    const chavePix = botao.dataset.pixKey;

    if (!chavePix) {
      botao.textContent = "Chave indisponível";
      setTimeout(() => {
        botao.textContent = "Copiar chave PIX";
      }, 1800);
      return;
    }

    try {
      await copiarTexto(chavePix);
      botao.textContent = "Copiado!";
      botao.classList.add("copiado");
      document.getElementById("pixCopiadoModal")?.showModal();
    } catch (_erro) {
      botao.textContent = "Erro ao copiar";
    }

    setTimeout(() => {
      botao.textContent = "Copiar chave PIX";
      botao.classList.remove("copiado");
    }, 1800);
  });
}

