import 'dotenv/config';

const issuer = new URL(process.env.KEYCLOAK_ISSUER || 'http://localhost:8080/realms/pelucia');
const realm = issuer.pathname.match(/^(.*)\/realms\/([^/]+)\/?$/);
const { KC_BOOTSTRAP_ADMIN_PASSWORD, KEYCLOAK_PROVISIONER_SECRET } = process.env;
if (!realm || !KC_BOOTSTRAP_ADMIN_PASSWORD || !KEYCLOAK_PROVISIONER_SECRET ||
    !['localhost', '127.0.0.1'].includes(issuer.hostname)) {
  console.error('Use o Keycloak local e configure KC_BOOTSTRAP_ADMIN_PASSWORD e KEYCLOAK_PROVISIONER_SECRET no .env.');
  process.exit(1);
}

const base = issuer.origin + realm[1];
const serviceId = 'pelucia-provisioner';

async function configurar() {
  const tokenResponse = await fetch(`${base}/realms/master/protocol/openid-connect/token`, {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'password',
      client_id: 'admin-cli',
      username: process.env.KC_BOOTSTRAP_ADMIN_USERNAME || 'keycloak-admin',
      password: KC_BOOTSTRAP_ADMIN_PASSWORD,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!tokenResponse.ok) throw new Error(`Login do console recusado (HTTP ${tokenResponse.status}).`);
  const { access_token: token } = await tokenResponse.json();

  async function api(path, method = 'GET', data) {
    const response = await fetch(`${base}/admin/realms/${realm[2]}${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, ...(data && { 'Content-Type': 'application/json' }) },
      body: data && JSON.stringify(data),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error(`Keycloak retornou HTTP ${response.status} em ${path}.`);
    if (method === 'GET') return response.json();
  }

  const [existingClient] = await api(`/clients?clientId=${serviceId}`);
  const settings = {
    clientId: serviceId,
    protocol: 'openid-connect',
    enabled: true,
    publicClient: false,
    clientAuthenticatorType: 'client-secret',
    secret: KEYCLOAK_PROVISIONER_SECRET,
    serviceAccountsEnabled: true,
    standardFlowEnabled: false,
    implicitFlowEnabled: false,
    directAccessGrantsEnabled: false,
    fullScopeAllowed: false,
  };
  if (existingClient) await api(`/clients/${existingClient.id}`, 'PUT', { ...settings, id: existingClient.id });
  else await api('/clients', 'POST', settings);

  const [client] = await api(`/clients?clientId=${serviceId}`);
  const escopos = await api('/client-scopes');
  const escopoAdmin = escopos.find(({ name }) => name === 'kc-admin-api');
  if (escopoAdmin) {
    await api(`/clients/${client.id}/default-client-scopes/${escopoAdmin.id}`, 'PUT');
  }
  const [realmManagement] = await api('/clients?clientId=realm-management');
  const papeis = await Promise.all(['manage-users', 'view-realm'].map(async (papel) => {
    const { id, name } = await api(`/clients/${realmManagement.id}/roles/${papel}`);
    return { id, name };
  }));
  const serviceAccount = await api(`/clients/${client.id}/service-account-user`);
  await api(`/clients/${client.id}/scope-mappings/clients/${realmManagement.id}`, 'POST', papeis);
  await api(`/users/${serviceAccount.id}/role-mappings/clients/${realmManagement.id}`, 'POST', papeis);
  console.log('Cliente de provisionamento de voluntários configurado.');
}

configurar().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
