import { icon } from '../../components/icons.js';
import { announceSuccess, pageHeading, state } from '../../components/managementShell.js';
import { feedbackSlot, modalFeedback, openModal } from '../../components/modal.js';
import { adminRequest } from '../../services/adminApi.js';
import { escaparHTML as esc } from '../../utils/management.js';

const formatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeStyle: 'short' });
const normalize = (text) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR');

export function renderMessageManagement() {
  return `<section class="gestao g-messages-page"><div class="g-container">
    ${pageHeading('Mensagens recebidas', 'Consulte os contatos enviados pela página inicial.', '<button class="g-btn g-btn-neutral" type="button" data-refresh-messages>Atualizar</button>')}
    <section class="g-panel g-ledger" aria-labelledby="received-messages-title">
      <h2 id="received-messages-title">${icon('mail')}Caixa de entrada</h2>
      <div class="g-messages-toolbar">
        <label class="g-search">${icon('search')}<input type="search" aria-label="Buscar mensagens" placeholder="Buscar por nome, e-mail ou mensagem" data-message-search></label>
        <span role="status" data-message-count></span>
      </div>
      <div data-message-list>${state('Carregando mensagens…')}</div>
    </section>
  </div></section>`;
}

function showMessage(item, onDelete) {
  const address = encodeURIComponent(item.email).replace('%40', '@');
  const subject = item.assunto ? `Re: ${item.assunto}` : 'Contato PeluCIA';
  const dialog = openModal({
    title: esc(item.assunto || item.nome),
    description: `${esc(item.nome)} · ${esc(item.email)} · ${formatter.format(new Date(item.criado_em))}`,
    content: `<p class="g-message-body">${esc(item.mensagem)}</p>
      <div class="g-modal-actions">
        <button type="button" class="g-btn g-btn-neutral" data-close-modal>Fechar</button>
        <button type="button" class="g-btn g-btn-danger" data-delete-message>Apagar mensagem</button>
        <a class="g-btn g-btn-primary" href="mailto:${esc(address)}?subject=${esc(encodeURIComponent(subject))}">${icon('mail')}Responder por e-mail</a>
      </div>`,
  });
  dialog.querySelector('[data-delete-message]').addEventListener('click', () => onDelete(item));
}

function confirmMessageDelete(item, onConfirm) {
  const dialog = openModal({
    title: 'Apagar mensagem?',
    description: `${esc(item.nome)} · ${esc(item.email)}`,
    content: `<form>
      <p>Esta mensagem será removida da caixa de entrada.</p>
      ${feedbackSlot()}
      <div class="g-modal-actions">
        <button type="button" class="g-btn g-btn-neutral" data-close-modal>Cancelar</button>
        <button type="submit" class="g-btn g-btn-danger">Apagar</button>
      </div>
    </form>`,
  });
  dialog.querySelector('form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = event.currentTarget.querySelector('[type="submit"]');
    button.disabled = true;
    try {
      await onConfirm(item);
      if (dialog.isConnected) dialog.close();
    } catch (error) {
      modalFeedback(dialog, error.message || 'Não foi possível apagar a mensagem.');
      button.disabled = false;
    }
  });
}

export function initMessageManagement() {
  const root = document.querySelector('.g-messages-page');
  const list = root.querySelector('[data-message-list]');
  const count = root.querySelector('[data-message-count]');
  const search = root.querySelector('[data-message-search]');
  const refresh = root.querySelector('[data-refresh-messages]');
  const controller = new AbortController();
  let records;

  function draw() {
    if (!records) return;
    const query = normalize(search.value.trim());
    const shown = records.filter((item) =>
      [item.assunto || '', item.nome, item.email, item.mensagem].some((field) => normalize(field).includes(query)));
    count.textContent = `${shown.length} ${shown.length === 1 ? 'mensagem' : 'mensagens'}`;
    list.innerHTML = shown.length ? shown.map((item) => `
      <article class="g-transaction g-message">
        <span class="g-stat-icon">${icon('mail')}</span>
        <div class="g-transaction-copy">
          <h3>${esc(item.assunto || item.nome)}</h3>
          <small>${item.assunto ? `${esc(item.nome)} · ` : ''}${esc(item.email)} · ${formatter.format(new Date(item.criado_em))}</small>
          <p>${esc(item.mensagem)}</p>
        </div>
        <button class="g-btn g-btn-neutral" type="button" data-read-message="${esc(item.id)}">Ver mensagem</button>
      </article>`).join('') : state(query ? 'Nenhuma mensagem corresponde à busca.' : 'Nenhuma mensagem recebida.');
  }

  async function load() {
    if (refresh.disabled) return;
    refresh.disabled = true;
    records = undefined;
    count.textContent = '';
    list.innerHTML = state('Carregando mensagens…');
    try {
      records = await adminRequest('/api/contato', { signal: controller.signal });
      if (root.isConnected) draw();
    } catch (error) {
      if (error.name !== 'AbortError' && root.isConnected) {
        list.innerHTML = state(esc(error.message), { error: true, retry: true });
      }
    } finally {
      refresh.disabled = false;
    }
  }

  search.addEventListener('input', draw);
  root.addEventListener('click', (event) => {
    if (event.target.closest('[data-refresh-messages], [data-retry]')) {
      load();
      return;
    }
    const button = event.target.closest('[data-read-message]');
    if (button) {
      const item = records?.find(({ id }) => String(id) === button.dataset.readMessage);
      if (item) showMessage(item, (message) => confirmMessageDelete(message, async ({ id }) => {
        await adminRequest(`/api/contato/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          signal: controller.signal,
        });
        records = records.filter((record) => String(record.id) !== String(id));
        draw();
        announceSuccess(root, 'Mensagem apagada.');
      }));
    }
  });
  load();
  return () => controller.abort();
}
