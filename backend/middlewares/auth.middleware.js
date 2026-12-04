import 'dotenv/config';
import { createRemoteJWKSet, jwtVerify } from 'jose';

const issuer = process.env.KEYCLOAK_ISSUER || 'http://localhost:8080/realms/pelucia';
const jwks = createRemoteJWKSet(new URL(`${issuer}/protocol/openid-connect/certs`));

async function autenticar(req, res, next) {
  const token = /^Bearer (\S+)$/i.exec(req.get('authorization') || '')?.[1];
  if (!token) {
    return res.status(401).json({ sucesso: false, message: 'Acesso não autorizado.' });
  }

  try {
    const { payload } = await jwtVerify(token, jwks, {
      issuer,
      audience: 'pelucia-api',
      algorithms: ['RS256'],
      requiredClaims: ['sub', 'exp'],
    });
    if (payload.azp !== 'pelucia-web' || payload.typ !== 'Bearer') {
      return res.status(401).json({ sucesso: false, message: 'Acesso não autorizado.' });
    }
    req.auth = payload;
  } catch {
    return res.status(401).json({ sucesso: false, message: 'Acesso não autorizado.' });
  }

  next();
}

export function possuiPapel(req, papel) {
  const roles = req.auth?.realm_access?.roles;
  return Array.isArray(roles) && roles.includes(papel);
}

export function autenticarSeInformado(req, res, next) {
  res.vary('Authorization');
  if (req.get('authorization') === undefined) return next();
  return autenticar(req, res, next);
}

function exigirPapel(papel) {
  return (req, res, next) => autenticar(req, res, () => {
    if (!possuiPapel(req, papel)) {
      return res.status(403).json({ sucesso: false, message: 'Seu perfil não tem acesso a este recurso.' });
    }
    return next();
  });
}

export const exigirAdmin = exigirPapel('admin');
export const exigirVoluntario = exigirPapel('voluntario');
