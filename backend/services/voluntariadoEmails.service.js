import nodemailer from 'nodemailer';
import pool from '../config/db.js';
import { emailVoluntariadoValido } from './voluntarios.service.js';
import { provisionarContaVoluntario } from './keycloakProvisionamento.service.js';

function obterConfiguracao() {
  const { SMTP_HOST, SMTP_PORT = '587', SMTP_SECURE, SMTP_USER, SMTP_PASSWORD, SMTP_FROM,
    SMTP_LOCAL_INSEGURO, VOLUNTEER_LOGIN_URL } = process.env;
  if (!SMTP_HOST || !SMTP_FROM || !VOLUNTEER_LOGIN_URL) return null;
  const local = SMTP_LOCAL_INSEGURO === 'true' && ['localhost', '127.0.0.1'].includes(SMTP_HOST);
  const login = new URL(VOLUNTEER_LOGIN_URL);
  const loginLocal = login.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(login.hostname);
  if ((login.protocol !== 'https:' && !loginLocal) || login.username || login.password) {
    throw new Error('Configure VOLUNTEER_LOGIN_URL com HTTPS.');
  }
  return {
    remetente: SMTP_FROM,
    login: login.href,
    transporte: nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: SMTP_SECURE === 'true',
      requireTLS: !local && SMTP_SECURE !== 'true',
      ...(SMTP_USER && SMTP_PASSWORD && { auth: { user: SMTP_USER, pass: SMTP_PASSWORD } }),
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 10000,
    }),
  };
}

async function enviarResultado(client, job, configuracao) {
  if (!emailVoluntariadoValido(job.email)) throw new Error('Destinatário inválido.');
  let conta;
  if (job.decisao === 'aprovado' && !job.keycloak_sub) {
    conta = await provisionarContaVoluntario(job);
    await client.query('UPDATE voluntarios SET keycloak_sub = $1 WHERE id = $2', [conta.sub, job.inscricao_id]);
  }

  const aprovado = job.decisao === 'aprovado';
  const subject = aprovado ? 'Sua inscrição no PeluCIA foi aprovada' : 'Resultado da inscrição no PeluCIA';
  let text = `Olá, ${job.nome}.\n\nSua inscrição de voluntariado no PeluCIA não foi aprovada nesta etapa. Agradecemos seu interesse em ajudar.\n\nEquipe PeluCIA`;
  if (aprovado) {
    const acesso = conta
      ? `E-mail de acesso: ${job.email}\nSenha temporária: ${conta.senha}\nVocê deverá escolher uma nova senha no primeiro acesso.`
      : 'Entre com a conta que já está vinculada à sua inscrição.';
    text = `Olá, ${job.nome}.\n\nSua inscrição de voluntariado no PeluCIA foi aprovada.\n\nAcesse ${configuracao.login} e escolha Sou Voluntário.\n\n${acesso}\n\nEquipe PeluCIA`;
  }
  const entrega = await configuracao.transporte.sendMail({
    from: configuracao.remetente,
    to: { address: job.email, name: '' },
    subject,
    text,
    messageId: `<voluntariado-${job.chave_provisionamento}-${job.id}@pelucia.local>`,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  if (!entrega.accepted.length) throw new Error('O servidor SMTP recusou o destinatário.');
}

export async function processarEmailVoluntariado(configuracao) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows: [job] } = await client.query(`
      SELECT e.id, e.inscricao_id, e.decisao, e.tentativas, v.nome, v.email, v.keycloak_sub, v.chave_provisionamento
      FROM voluntariado_emails e
      JOIN voluntarios v ON v.id = e.inscricao_id AND v.status = e.decisao
      WHERE e.enviado_em IS NULL AND e.cancelado_em IS NULL AND e.tentar_em <= NOW()
      ORDER BY e.tentar_em, e.id
      LIMIT 1 FOR UPDATE OF v SKIP LOCKED
    `);
    if (!job) {
      await client.query('COMMIT');
      return false;
    }
    const pendente = await client.query(
      'SELECT id FROM voluntariado_emails WHERE id = $1 AND enviado_em IS NULL AND cancelado_em IS NULL FOR UPDATE',
      [job.id]
    );
    if (!pendente.rowCount) {
      await client.query('COMMIT');
      return true;
    }

    await client.query('SAVEPOINT envio');
    try {
      await enviarResultado(client, job, configuracao);
      await client.query('UPDATE voluntariado_emails SET enviado_em = NOW() WHERE id = $1', [job.id]);
    } catch {
      await client.query('ROLLBACK TO SAVEPOINT envio');
      const esperaSegundos = Math.min(3600, 30 * 2 ** Math.min(job.tentativas, 7));
      await client.query(
        `UPDATE voluntariado_emails
         SET tentativas = tentativas + 1, tentar_em = NOW() + ($2 * INTERVAL '1 second')
         WHERE id = $1`, [job.id, esperaSegundos]
      );
      console.error(`Envio de voluntariado ${job.id} pendente após falha. Nova tentativa programada.`);
    }
    await client.query('COMMIT');
    return true;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export function iniciarEmailsVoluntariado() {
  let configuracao;
  try {
    configuracao = obterConfiguracao();
  } catch {
    console.error('Confira a configuração de e-mail do voluntariado.');
    return;
  }
  if (!configuracao) return;

  async function enviarPendentes() {
    try {
      for (let i = 0; i < 15; i++) {
        if (!(await processarEmailVoluntariado(configuracao))) break;
      }
    } catch {
      console.error('Não foi possível processar a fila de e-mails do voluntariado.');
    } finally {
      setTimeout(enviarPendentes, 5000).unref();
    }
  }
  enviarPendentes();
}
