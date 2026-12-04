import { renderSectionHeading } from "../components/titles.js";
import { apiUrl } from "../services/api.js";
import { noticiasLocais } from "../data/noticias.js";

export function renderHomePage() {
  return `
    <section class="hero-home">
      <div class="container hero-conteudo">
        <div class="hero-texto">
          <h1>Transforme uma vida com amor e carinho</h1>
          <p>
           O PeluCIA é uma iniciativa social criada por estudantes da UFC - Campus Quixadá, dedicada ao cuidado e à proteção dos animais que vivem no campus. Por meio de ações de alimentação, doações, vacinação e cuidados com a saúde, buscamos promover o bem-estar e proporcionar uma melhor qualidade de vida aos cães e gatos do campus.
          </p>

          <div class="hero-botoes">
            <a href="/ajudar" class="btn-dourado">
              <img src="/icons/ajudar.webp" alt="">
              Quero Ajudar
            </a>
            <a href="/voluntario" class="btn-contorno-branco">Seja Voluntário</a>
          </div>
        </div>

        <div class="hero-foto">
          <img class="hero-imagem" src="/images/home/pelucia.webp" alt="Animais do campus Quixadá">
        </div>
      </div>
    </section>

    <section class="ultimas-noticias">
      <div class="container">
        <h2>Últimas Notícias</h2>
        <h3 class="subtitle-noticias">Acompanhe as novidades do projeto</h3>
        <div id="homeNoticias" class="home-noticias-lista">
          <p class="noticias-status">Carregando notícias...</p>
        </div>
      </div>
    </section>



    <section class="contato">
      <div class="container">
        ${renderSectionHeading({
          title: "Entre em Contato",
          subtitle: "Tem dúvidas? Quer saber mais sobre o projeto? Envie sua mensagem!",
        })}

        <form class="formulario-contato" id="formContatoHome">
          <label for="name">Nome</label>
          <input placeholder="Seu nome completo" type="text" id="name" name="name" required>

          <label for="email">E-mail</label>
          <input placeholder="seu@email.com" type="email" id="email" name="email" required>

          <label for="subject">Assunto</label>
          <input placeholder="Adicione o assunto ao qual você deseja falar" type="text" id="subject" name="subject" required>

          <label for="message">Mensagem</label>
          <textarea placeholder="Escreva sua mensagem aqui..." id="message" name="message" required></textarea>

          <button type="submit">Enviar Mensagem</button>
          <p class="feedback-form" id="feedbackContatoHome" role="status" aria-live="polite"></p>
        </form>
      </div>
    </section>

    <dialog
      class="contato-modal"
      id="contatoSucessoModal"
      aria-labelledby="contatoSucessoTitulo"
      aria-describedby="contatoSucessoDescricao"
    >
      <div class="contato-modal-icone" aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false">
          <circle cx="12" cy="12" r="10" fill="currentColor"></circle>
          <path d="m8 12 2.5 2.5L16.5 9" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
        </svg>
      </div>
      <h2 id="contatoSucessoTitulo">Mensagem enviada com sucesso!</h2>
      <p id="contatoSucessoDescricao">Aguarde o retorno da equipe PeluCIA.</p>
      <button class="contato-modal-fechar" type="button" data-fechar-contato autofocus>Fechar</button>
    </dialog>
  `;
}

function escaparHTML(valor) {
  return String(valor ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatarData(data) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(data));
}

function renderizarNoticiaHome(noticia) {
  return `
    <article class="card-noticia">
      <img src="${escaparHTML(noticia.foto)}" alt="${escaparHTML(noticia.titulo)}">
      <div class="card-texto">
        <span class="categoria">${escaparHTML(noticia.tipo)}</span>
        <h3>${escaparHTML(noticia.titulo_destaque || noticia.titulo)}</h3>
        <p class="data">${formatarData(noticia.data)}</p>
        <p>${escaparHTML(noticia.resumo)}</p>
        <a href="/noticias" class="btn-card">Ler mais</a>
      </div>
    </article>
  `;
}

export async function initHomePage() {
  const lista = document.getElementById("homeNoticias");
  const formContato = document.getElementById("formContatoHome");
  const feedbackContato = document.getElementById("feedbackContatoHome");
  const contatoSucessoModal = document.getElementById("contatoSucessoModal");

  if (!lista) {
    return;
  }

  contatoSucessoModal.querySelector("[data-fechar-contato]").addEventListener("click", () => {
    contatoSucessoModal.close();
  });
  contatoSucessoModal.addEventListener("click", (event) => {
    if (event.target === contatoSucessoModal) {
      contatoSucessoModal.close();
    }
  });

  try {
    const resposta = await fetch(apiUrl("/api/noticias"), { signal: AbortSignal.timeout(3000) });
    const resultado = await resposta.json();

    if (!resposta.ok || !resultado.sucesso) {
      throw new Error();
    }

    const ultimasNoticias = resultado.data
      .sort((a, b) => new Date(b.data) - new Date(a.data))
      .slice(0, 3);

    if (ultimasNoticias.length === 0) {
      lista.innerHTML = '<p class="noticias-status">Nenhuma notícia cadastrada.</p>';
      return;
    }

    lista.innerHTML = ultimasNoticias.map(renderizarNoticiaHome).join("");
  } catch (erro) {
    const noticiasOrdenadas = [...noticiasLocais].sort(
      (a, b) => new Date(b.data) - new Date(a.data)
    );
    lista.innerHTML = noticiasOrdenadas
      .slice(0, 3)
      .map(renderizarNoticiaHome)
      .join("");
  }

  formContato?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const botaoEnviar = formContato.querySelector('button[type="submit"]');
    botaoEnviar.disabled = true;
    feedbackContato.textContent = "Salvando mensagem...";
    feedbackContato.className = "feedback-form";

    try {
      const resposta = await fetch(apiUrl("/api/contato"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nome: document.getElementById("name").value,
          email: document.getElementById("email").value,
          mensagem: document.getElementById("message").value,
        }),
      });

      const resultado = await resposta.json();

      if (resposta.ok) {
        feedbackContato.textContent = "";
        feedbackContato.className = "feedback-form";
        formContato.reset();
        contatoSucessoModal.showModal();
      } else {
        feedbackContato.textContent = resultado.message || "Erro ao salvar mensagem.";
        feedbackContato.className = "feedback-form feedback-erro";
      }
    } catch (_erro) {
      feedbackContato.textContent = "Não foi possível conectar ao servidor.";
      feedbackContato.className = "feedback-form feedback-erro";
    } finally {
      botaoEnviar.disabled = false;
    }
  });
}
