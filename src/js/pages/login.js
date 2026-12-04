import { usesLocalData } from "../services/adminApi.js";
import { isKeycloakAuthenticated, loginWithKeycloak } from "../services/keycloak.js";

const RECUPERACAO_ACESSO = "mailto:pelu.ciaqxd@gmail.com?subject=Recuperação de acesso - PeluCIA";

const ICONE_CADEADO = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;

const ICONE_USUARIOS = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;

const SUBTITULOS = {
  escolha: "Área restrita a administradores e voluntários",
  administrador: "Área restrita a administrador",
  voluntario: "Área restrita a voluntários",
};

function renderFormLogin(tipo) {
  return `
    <form class="login-form" data-tipo="${tipo}" id="formLogin-${tipo}">
      <label for="emailLogin-${tipo}">E-mail</label>
      <input type="email" id="emailLogin-${tipo}" placeholder="seu@email.com" required>

      <label for="senhaLogin-${tipo}">Senha</label>
      <input type="password" id="senhaLogin-${tipo}" placeholder="••••••••" required>

      <div class="login-opcoes">
        <label class="login-lembrar" for="lembrar-${tipo}">
          <input type="checkbox" id="lembrar-${tipo}">
          Lembrar de mim
        </label>
        <button type="button" class="login-esqueci" data-login-esqueci>Esqueci a senha</button>
      </div>

      <button type="submit" class="btn-submit">Entrar</button>
      <p class="admin-feedback login-feedback" id="feedbackLogin-${tipo}" role="status" aria-live="polite"></p>
    </form>
  `;
}

function renderKeycloakAccess({ admin, voluntario, denied, authError }) {
  if (isKeycloakAuthenticated()) {
    const aviso = !admin && !voluntario
      ? "Sua conta ainda não tem acesso ao PeluCIA."
      : denied ? "Seu perfil não tem acesso a esta página." : "";
    return `
      ${aviso ? `<p class="admin-feedback login-feedback erro" role="status">${aviso}</p>` : ""}
      ${admin ? '<a class="btn-submit login-escolha" href="/admin">Painel administrativo</a>' : ""}
      ${voluntario ? '<a class="btn-submit login-escolha" href="/area-voluntario">Área do voluntário</a>' : ""}
    `;
  }

  return `
    <div class="login-view">
      <button type="button" class="btn-submit login-escolha" data-keycloak-role="admin">Sou Administrador</button>
      <button type="button" class="btn-submit login-escolha" data-keycloak-role="voluntario">Sou Voluntário</button>
    </div>
    <p class="admin-feedback login-feedback erro" id="feedbackKeycloak" role="status" ${authError ? "" : "hidden"}>${authError
      ? "Não foi possível conectar ao serviço de autenticação. Tente novamente."
      : ""}</p>
  `;
}

export function renderLoginPage(state = {}) {
  return `
    <section class="login-page">
      <div class="login-wrapper">
        <div class="login-topo">
          <img src="/images/logos/logo-ii.png" alt="Logo PeluCIA">
          <h1>PeluCIA</h1>
          <p class="login-subtitulo" id="loginSubtitulo">${SUBTITULOS.escolha}</p>
        </div>

        <div class="login-card">
          <h2 class="login-card-titulo">${ICONE_CADEADO} Entrar</h2>
          <p class="login-card-descricao">Acesse com suas credenciais de administrador ou voluntário</p>

          ${usesLocalData() ? `<div class="login-view" data-view="escolha">
            <button type="button" class="btn-submit login-escolha" data-login-view="administrador">Sou Administrador</button>
            <button type="button" class="btn-submit login-escolha" data-login-view="voluntario">Sou Voluntário</button>
          </div>

          <div class="login-view" data-view="administrador" hidden>
            ${renderFormLogin("administrador")}
          </div>

          <div class="login-view" data-view="voluntario" hidden>
            ${renderFormLogin("voluntario")}
          </div>` : renderKeycloakAccess(state)}
        </div>

        <button type="button" class="login-voltar" data-login-view="escolha" hidden>Voltar</button>

        <div class="login-aviso" id="loginAviso">
          ${ICONE_USUARIOS}
          <p>
            O acesso é restrito a <strong>administradores</strong> e <strong>voluntários aprovados</strong>.
            Para se tornar voluntário, <a href="/voluntario">preencha o formulário de inscrição</a>.
          </p>
        </div>
      </div>

      <dialog class="login-recuperar-dialog" aria-labelledby="loginRecuperarTitulo" aria-describedby="loginRecuperarDescricao">
        <h2 id="loginRecuperarTitulo">Recuperar senha</h2>
        <p id="loginRecuperarDescricao">Deseja enviar uma nova senha para o email que você se cadastrou para redefinir sua senha atual ?</p>
        <div class="login-recuperar-acoes">
          <button type="button" class="login-recuperar-sim" data-recuperar-confirmar>Sim</button>
          <button type="button" class="login-recuperar-cancelar" data-recuperar-cancelar>Cancelar</button>
        </div>
      </dialog>
    </section>
  `;
}

function mostrarView(nome) {
  document.querySelectorAll(".login-view").forEach((view) => {
    view.hidden = view.dataset.view !== nome;
  });

  const subtitulo = document.getElementById("loginSubtitulo");
  const aviso = document.getElementById("loginAviso");
  const botaoVoltar = document.querySelector(".login-voltar");

  if (subtitulo) {
    subtitulo.textContent = SUBTITULOS[nome];
  }

  if (aviso) {
    aviso.hidden = nome !== "escolha";
  }

  if (botaoVoltar) {
    botaoVoltar.hidden = nome === "escolha";
  }
}

async function enviarLogin(form) {
  if (!import.meta.env.DEV) return;

  const tipo = form.dataset.tipo;
  const feedback = document.getElementById(`feedbackLogin-${tipo}`);
  const botaoEnviar = form.querySelector('button[type="submit"]');
  const email = document.getElementById(`emailLogin-${tipo}`).value.trim();
  const senha = document.getElementById(`senhaLogin-${tipo}`).value;
  const lembrar = document.getElementById(`lembrar-${tipo}`)?.checked;

  botaoEnviar.disabled = true;
  feedback.textContent = "Entrando...";
  feedback.className = "admin-feedback login-feedback";

  try {
    const administrador = tipo === "administrador";
    const { loginLocal } = await import("../dev/session.js");
    loginLocal(email, senha, administrador ? "admin" : "voluntario");

    if (lembrar) {
      localStorage.setItem(`loginEmail-${tipo}`, email);
    } else {
      localStorage.removeItem(`loginEmail-${tipo}`);
    }
    window.location.href = administrador ? "/admin" : "/area-voluntario";
  } catch (erro) {
    feedback.textContent = erro.message || "Não foi possível conectar ao servidor.";
    feedback.className = "admin-feedback login-feedback erro";
  } finally {
    botaoEnviar.disabled = false;
  }
}

export function initLoginPage() {
  if (!usesLocalData()) {
    const buttons = document.querySelectorAll("[data-keycloak-role]");
    buttons.forEach((button) => {
      button.addEventListener("click", async () => {
        buttons.forEach((option) => { option.disabled = true; });
        const feedback = document.getElementById("feedbackKeycloak");
        feedback.textContent = "";
        feedback.hidden = true;
        try {
          await loginWithKeycloak(button.dataset.keycloakRole);
        } catch {
          feedback.textContent = "Não foi possível abrir o login. Tente novamente.";
          feedback.hidden = false;
          buttons.forEach((option) => { option.disabled = false; });
        }
      });
    });
    return;
  }

  mostrarView("escolha");

  document.querySelectorAll(".login-form").forEach((form) => {
    const tipo = form.dataset.tipo;
    const email = document.getElementById(`emailLogin-${tipo}`);
    const lembrar = document.getElementById(`lembrar-${tipo}`);
    const emailSalvo = localStorage.getItem(`loginEmail-${tipo}`);

    if (email && emailSalvo) {
      email.value = emailSalvo;
      if (lembrar) {
        lembrar.checked = true;
      }
    }
  });

  document.querySelectorAll("[data-login-view]").forEach((botao) => {
    botao.addEventListener("click", () => mostrarView(botao.dataset.loginView));
  });

  document.querySelectorAll(".login-form").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      enviarLogin(form);
    });
  });
  
  const recuperarDialog = document.querySelector(".login-recuperar-dialog");

  document.querySelectorAll(".login-esqueci").forEach((botao) => {
    botao.addEventListener("click", () => {
      recuperarDialog.showModal();
    });
  });

  recuperarDialog.querySelector("[data-recuperar-cancelar]").addEventListener("click", () => {
    recuperarDialog.close();
  });

  recuperarDialog.querySelector("[data-recuperar-confirmar]").addEventListener("click", () => {
    recuperarDialog.close();
    window.location.href = RECUPERACAO_ACESSO;
  });

  recuperarDialog.addEventListener("click", (event) => {
    if (event.target === recuperarDialog) {
      recuperarDialog.close();
    }
  });
}

