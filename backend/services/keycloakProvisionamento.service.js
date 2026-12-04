import { createHmac } from 'node:crypto';

export async function provisionarContaVoluntario(inscricao) {
  const { KEYCLOAK_PROVISIONER_SECRET, VOLUNTEER_PASSWORD_SECRET } = process.env;
  if (!KEYCLOAK_PROVISIONER_SECRET || !/^[a-f0-9]{64}$/i.test(VOLUNTEER_PASSWORD_SECRET || '')) {
    throw new Error('Provisionamento de voluntários sem configuração.');
  }

  const issuer = (process.env.KEYCLOAK_ISSUER || 'http://localhost:8080/realms/pelucia').replace(/\/$/, '');
  const realm = new URL(issuer);
  const admin = issuer.replace(/\/realms\/([^/]+)$/, '/admin/realms/$1');
  if (issuer === admin || (realm.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(realm.hostname))) {
    throw new Error('Configure um emissor Keycloak válido para o provisionamento.');
  }

  const respostaToken = await fetch(`${issuer}/protocol/openid-connect/token`, {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: 'pelucia-provisioner',
      client_secret: KEYCLOAK_PROVISIONER_SECRET,
    }),
    signal: AbortSignal.timeout(5000),
  });
  if (!respostaToken.ok) throw new Error('Autenticação do serviço Keycloak recusada.');
  const { access_token: token } = await respostaToken.json();

  async function requisitar(path, method = 'GET', data) {
    const resposta = await fetch(admin + path, {
      method,
      headers: { Authorization: `Bearer ${token}`, ...(data && { 'Content-Type': 'application/json' }) },
      body: data && JSON.stringify(data),
      signal: AbortSignal.timeout(5000),
    });
    if (!resposta.ok) throw new Error(`Keycloak retornou HTTP ${resposta.status}.`);
    return resposta;
  }

  const username = `pelucia-v-${inscricao.chave_provisionamento}`;
  const email = inscricao.email.toLowerCase();
  const senha = 'Pv9!' + createHmac('sha256', Buffer.from(VOLUNTEER_PASSWORD_SECRET, 'hex'))
    .update(inscricao.chave_provisionamento).digest('base64url').slice(0, 24);
  const buscarConta = async () => {
    const resposta = await requisitar(`/users?username=${encodeURIComponent(username)}&exact=true`);
    return (await resposta.json()).find((usuario) => usuario.username === username);
  };

  let usuario = await buscarConta();
  if (!usuario) {
    const [firstName, ...sobrenome] = inscricao.nome.split(/\s+/);
    await requisitar('/users', 'POST', {
      username,
      email,
      firstName,
      lastName: sobrenome.join(' ') || 'PeluCIA',
      enabled: true,
      emailVerified: false,
      requiredActions: ['UPDATE_PASSWORD'],
      credentials: [{ type: 'password', value: senha, temporary: true }],
    });
    usuario = await buscarConta();
  }
  if (!usuario?.id || usuario.email?.toLowerCase() !== email) {
    throw new Error('Conta de provisionamento incompatível com a inscrição.');
  }

  const respostaPapel = await requisitar('/roles/voluntario');
  const { id, name } = await respostaPapel.json();
  await requisitar(`/users/${encodeURIComponent(usuario.id)}/role-mappings/realm`, 'POST', [{ id, name }]);
  return { sub: usuario.id, senha };
}
