import { initHeaderEffect, renderHeader } from './js/components/header.js';
import { renderFooter } from './js/components/footer.js';
import { initAjudarPage, renderAjudarPage } from './js/pages/ajudar.js';
import { initHomePage, renderHomePage } from './js/pages/home.js';
import { initLoginPage, renderLoginPage } from './js/pages/login.js';
import { initNoticiasPage, renderNoticiasPage } from './js/pages/noticias.js';
import { renderSobrePage } from './js/pages/sobre.js';
import { initVoluntarioPage, renderVoluntarioPage } from './js/pages/voluntario.js';
import './css/gestao.css';
import { renderAdminDashboard } from './js/pages/adminDashboard.js';
import { renderNewsManagement, initNewsManagement } from './js/pages/admin/noticias.js';
import { renderFinanceManagement, initFinanceManagement } from './js/pages/admin/contas.js';
import { renderMessageManagement, initMessageManagement } from './js/pages/admin/mensagens.js';
import { renderVolunteerManagement, initVolunteerManagement } from './js/pages/admin/voluntarios.js';
import { renderVolunteerArea, initVolunteerArea } from './js/pages/areaVoluntario.js';
import { renderManagementHeader, renderManagementFooter, initManagementHeader } from './js/components/managementShell.js';
import { usesLocalData, hasSession } from './js/services/adminApi.js';
import { initKeycloak, hasKeycloakRole, isKeycloakAuthenticated, takeSelectedLoginRole } from './js/services/keycloak.js';
import { closeModal } from './js/components/modal.js';

const routes = {
  '/': {
    render: renderHomePage,
    title: 'PeluCia - Home',
    afterRender: initHomePage,
  },
  '/index.html': {
    render: renderHomePage,
    title: 'PeluCia - Home',
    afterRender: initHomePage,
  },
  '/ajudar': {
    render: renderAjudarPage,
    title: 'PeluCia - Ajudar',
    pageClass: 'pagina-ajudar',
    afterRender: initAjudarPage,
  },
  '/noticias': {
    render: renderNoticiasPage,
    title: 'PeluCia - Notícias',
    afterRender: initNoticiasPage,
  },
  '/sobre': {
    render: renderSobrePage,
    title: 'PeluCia - Sobre',
  },
  '/voluntario': {
    render: renderVoluntarioPage,
    title: 'PeluCia - Voluntariado',
    pageClass: 'voluntariado-page',
    afterRender: initVoluntarioPage,
  },
  '/login': {
    render: renderLoginPage,
    title: 'Pelu&Cia - Login',
    afterRender: initLoginPage,
  },
  '/admin': {
    render: renderAdminDashboard,
    title: 'Pelu&Cia - Painel Administrativo',
    management: true,
  },
  '/admin/noticias': {
    render: renderNewsManagement,
    afterRender: initNewsManagement,
    title: 'Pelu&Cia - Gestão de Notícias',
    management: true,
  },
  '/admin/contas': {
    render: renderFinanceManagement,
    afterRender: initFinanceManagement,
    title: 'Pelu&Cia - Prestação de Contas',
    management: true,
  },
  '/admin/mensagens': {
    render: renderMessageManagement,
    afterRender: initMessageManagement,
    title: 'Pelu&Cia - Mensagens recebidas',
    management: true,
  },
  '/admin/voluntarios': {
    render: renderVolunteerManagement,
    afterRender: initVolunteerManagement,
    title: 'Pelu&Cia - Gestão de Voluntários',
    management: true,
  },
  '/area-voluntario': {
    render: renderVolunteerArea,
    afterRender: initVolunteerArea,
    title: 'Pelu&Cia - Área do Voluntário',
    management: true,
    volunteer: true,
  },
  '/admin-noticias': { redirect: '/admin/noticias' },
};

function mountFooter(route = {}) {
  const footerContainer = document.querySelector('#footer');

  if (footerContainer) {
    footerContainer.innerHTML = route.management ? renderManagementFooter() : renderFooter();
  }
}

function mountHeader(route = {}) {
  const headerContainer = document.querySelector('#header');

  if (headerContainer) {
    headerContainer.innerHTML = route.management ? renderManagementHeader() : renderHeader();
    if (route.management) {
      window.onscroll = null;
      initManagementHeader(route);
    } else initHeaderEffect();
  }
}

let disposePage;
let renderVersion = 0;

async function renderRoute() {
  const version = ++renderVersion;
  disposePage?.();
  disposePage = undefined;
  closeModal();
  const app = document.querySelector('#app');

  if (!app) {
    return;
  }

  let pathname = window.location.pathname;
  const redirect = routes[pathname]?.redirect;
  if (redirect) {
    window.history.replaceState({}, '', `${redirect}${window.location.search}${window.location.hash}`);
    pathname = redirect;
  }
  const role = routes[pathname]?.management ? (routes[pathname].volunteer ? 'voluntario' : 'admin') : null;
  const loginState = {};
  const localData = usesLocalData();

  if (!localData && (role || pathname === '/login')) {
    try {
      await initKeycloak();
    } catch {
      loginState.authError = true;
    }
    loginState.admin = hasKeycloakRole('admin');
    loginState.voluntario = hasKeycloakRole('voluntario');
  }

  const allowed = !role || await hasSession(role);
  if (version !== renderVersion) return;
  if (!allowed) {
    loginState.denied = isKeycloakAuthenticated();
    pathname = '/login';
    window.history.replaceState({}, '', '/login');
  } else if (pathname === '/login' && isKeycloakAuthenticated()) {
    const selectedRole = takeSelectedLoginRole();
    const selectedProfile = selectedRole === 'admin' || selectedRole === 'voluntario';
    if (selectedProfile && !loginState[selectedRole]) {
      loginState.denied = true;
    } else if (selectedProfile || loginState.admin !== loginState.voluntario) {
      const admin = selectedProfile ? selectedRole === 'admin' : loginState.admin;
      pathname = admin ? '/admin' : '/area-voluntario';
    }
    window.history.replaceState({}, '', pathname);
  }

  const route = routes[pathname] || routes['/'];

  app.className = route.pageClass || '';
  app.innerHTML = pathname === '/login' ? route.render(loginState) : route.render();
  document.title = route.title;
  mountHeader(route);
  mountFooter(route);
  const cleanup = route.afterRender?.();
  if (typeof cleanup === 'function') disposePage = cleanup;

  if (window.location.hash) {
    document.querySelector(window.location.hash)?.scrollIntoView();
  } else {
    window.scrollTo({ top: 0 });
  }
}

function navigateTo(path) {
  window.history.pushState({}, '', path);
  renderRoute();
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('a');

  if (!link || link.target || link.origin !== window.location.origin || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) {
    return;
  }

  const path = link.pathname;

  if (!routes[path]) {
    return;
  }

  event.preventDefault();
  navigateTo(`${path}${link.hash}`);
});

window.addEventListener('popstate', renderRoute);

mountHeader();

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    renderRoute();
  });
} else {
  renderRoute();
}
