import Keycloak from 'keycloak-js';

const loginRoleKey = 'pelucia.login.role';
let keycloak;
let initialization;
let passwordChangeStatus;

export function initKeycloak() {
  if (!initialization) {
    keycloak = new Keycloak({
      url: import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8080',
      realm: 'pelucia',
      clientId: 'pelucia-web',
    });
    keycloak.onActionUpdate = (status, action) => {
      if (action === 'UPDATE_PASSWORD') passwordChangeStatus = status;
    };
    initialization = keycloak.init({
      onLoad: 'check-sso',
      checkLoginIframe: false,
      pkceMethod: 'S256',
      redirectUri: window.location.origin + window.location.pathname,
    }).catch((error) => {
      keycloak = undefined;
      initialization = undefined;
      throw error;
    });
  }
  return initialization;
}

export function isKeycloakAuthenticated() {
  return Boolean(keycloak?.authenticated);
}

export function hasKeycloakRole(role) {
  return isKeycloakAuthenticated() && keycloak.hasRealmRole(role);
}

export async function loginWithKeycloak(role) {
  await initKeycloak();
  sessionStorage.setItem(loginRoleKey, role);
  try {
    await keycloak.login({ redirectUri: new URL('/login', window.location.origin).href });
  } catch (error) {
    sessionStorage.removeItem(loginRoleKey);
    throw error;
  }
}

export function takeSelectedLoginRole() {
  const role = sessionStorage.getItem(loginRoleKey);
  sessionStorage.removeItem(loginRoleKey);
  return role;
}

export function logoutKeycloak() {
  const redirectUri = new URL('/login', window.location.origin).href;
  if (isKeycloakAuthenticated()) return keycloak.logout({ redirectUri });
  window.location.assign(redirectUri);
}

export async function editVolunteerLoginEmail() {
  await initKeycloak();
  const redirectUri = new URL('/area-voluntario', window.location.origin).href;
  await keycloak.login({ action: 'UPDATE_PROFILE', redirectUri });
}

export async function changePassword(role) {
  await initKeycloak();
  if (!hasKeycloakRole(role)) throw new Error('Entre novamente para alterar sua senha.');
  const pathname = role === 'admin' ? '/admin' : '/area-voluntario';
  const redirectUri = new URL(pathname, window.location.origin).href;
  await keycloak.login({ action: 'UPDATE_PASSWORD', redirectUri });
}

export function takePasswordChangeStatus() {
  const status = passwordChangeStatus;
  passwordChangeStatus = undefined;
  return status;
}

export async function getAccessToken(role) {
  if (!isKeycloakAuthenticated()) throw new Error('Entre para continuar.');
  await keycloak.updateToken(30).catch(() => {
    throw new Error('Não foi possível renovar a sessão. Entre novamente.');
  });
  if (!hasKeycloakRole(role)) throw new Error('Seu perfil não tem acesso a este recurso.');
  return keycloak.token;
}
