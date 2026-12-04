import {
  renderPageHeader,
  renderSectionHeading,
} from "../components/titles.js";

export function renderSobrePage() {
  return `
    ${renderPageHeader({
      title: "Sobre o PeluCIA",
      subtitle:
        "Um projeto social feito por estudantes da UFC - Campus Quixadá, dedicado ao cuidado dos animais desde 2025.",
    })}

    <section class="nossa-historia">
      <div class="container historia-conteudo">
        <div class="historia-texto">
          ${renderSectionHeading({
            title: "Nossa História",
            className: "titulo-secao-esquerda",
          })}

          <p>
            O PeluCIA nasceu em Outubro de 2025, a partir da iniciativa de estudantes da UFC - Campus Quixadá, que se mobilizaram para cuidar da Pretinha, uma cadela do campus que estava doente e precisava de atenção e tratamento. O que começou como uma ação de cuidado com um único animal se expandiu, tornando-se uma iniciativa dedicada à proteção e ao bem-estar de todos os animais que vivem no campus.
          </p>

          <p>
            Nossa ação é baseada no cuidado contínuo, por meio da alimentação, vacinação, busca por tratamento veterinário e acompanhamento diário. Além disso, sempre que possível, trabalhamos para encontrar lares responsáveis, seguros e cheios de afeto para esses animais.
          </p>

          <p>
            Acreditamos que cada animal cuidado, cada adoção realizada e cada vida transformada reforçam o propósito da nossa iniciativa e nos motivam a continuar.
          </p>

          <p>
            O campus é o nosso ponto de encontro, mas nossa missão vai além dos espaços da universidade. Queremos combater a invisibilidade e o abandono, proporcionando a esses animais uma vida digna, segura e repleta de carinho. O que começou com a Pretinha hoje representa o compromisso coletivo com todos os animais do campus.
          </p>
        </div>

        <div class="historia-imagem">
          <img src="/images/noticias/pretinha.jpg" alt="Pretinha, cadela acolhida pela Pelu&Cia">
        </div>
      </div>
    </section>

    <section class="nosso-impacto">
      <div class="container">
        ${renderSectionHeading({
          title: "Nosso Impacto",
          subtitle:
            "Ao longo do tempo, o PeluCIA vem gerando impactos reais dentro do campus",
        })}

        <div class="impacto-grid">
          <div class="card-impacto">
            <span class="card-icone-circulo">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
            </span>
            <h3>Visibilidade</h3>
            <p>
              Muitos animais, antes ignorados, hoje são reconhecidos, acompanhados e cuidados por mais pessoas graças às nossas ações e divulgações.
            </p>
          </div>

          <div class="card-impacto">
            <span class="card-icone-circulo card-icone-amarelo">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </span>
            <h3>Mobilização</h3>
            <p>
              Conseguimos mobilizar a comunidade acadêmica para doações constantes de ração, potes e até brinquedos, melhorando a qualidade de vida dos animais.
            </p>
          </div>

          <div class="card-impacto">
            <span class="card-icone-circulo">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>
            </span>
            <h3>Cultura de Cuidado</h3>
            <p>
              Nosso trabalho contribui para criar uma cultura de responsabilidade e empatia dentro do campus, mostrando que esses animais merecem atenção e cuidado contínuo.
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="faca-parte">
      <div class="container">
        <div class="faca-parte-conteudo">
          <h2>Faça Parte dessa História</h2>
          <p>
            Seja através de uma doação ou voluntariado, você pode fazer a diferença na vida de um animal que precisa de ajuda.
          </p>
          <div class="faca-parte-botoes">
            <a href="/ajudar" class="btn-dourado">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
              Fazer uma Doação
            </a>
            <a href="/voluntario" class="btn-contorno-branco">Seja Voluntário</a>
          </div>
        </div>
      </div>
    </section>
  `;
}

