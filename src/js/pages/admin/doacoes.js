import { icon } from '../../components/icons.js';
import { state } from '../../components/managementShell.js';
import { feedbackSlot, modalFeedback } from '../../components/modal.js';
import { adminRequest } from '../../services/adminApi.js';
import { escaparHTML as esc } from '../../utils/management.js';

const fields = {
  pixChave: 'pix_chave',
  pixFavorecido: 'pix_favorecido',
  banco: 'banco',
  agencia: 'agencia',
  conta: 'conta',
  instituicao: 'instituicao',
  observacaoTransferencia: 'observacao_transferencia',
};

function renderForm(data) {
  const input = (field, label) => `<label>${label}<input name="${field}" value="${esc(data[fields[field]])}" required></label>`;
  return `<form class="g-form">
    <fieldset class="g-donation-fields">
      <h3>PIX</h3>
      <div class="g-form-columns">
        ${input('pixChave', 'Chave PIX')}
        ${input('pixFavorecido', 'Favorecido')}
      </div>
      <h3>Transferência bancária</h3>
      <div class="g-form-columns">
        ${input('banco', 'Banco')}
        ${input('instituicao', 'Instituição')}
        ${input('agencia', 'Agência')}
        ${input('conta', 'Conta')}
      </div>
      <label>Instruções para transferência <span class="g-label-muted">(opcional)</span>
        <textarea name="observacaoTransferencia" rows="3">${esc(data.observacao_transferencia)}</textarea>
      </label>
    </fieldset>
    ${feedbackSlot()}
    <div class="g-modal-actions"><button type="submit" class="g-btn g-btn-primary">Salvar dados de doação</button></div>
  </form>`;
}

export function renderDonationSettings() {
  return `<section class="g-panel g-donation-settings" role="tabpanel" id="finance-donation-panel" aria-labelledby="finance-donation-tab" tabindex="0" hidden>
    <h2>${icon('money')}Dados para doação</h2>
    <p>Estas informações serão exibidas na página Ajudar.</p>
    <div data-donation-form>${state('Carregando dados de doação…')}</div>
  </section>`;
}

export function initDonationSettings(panel, signal) {
  const container = panel.querySelector('[data-donation-form]');

  async function load() {
    container.innerHTML = state('Carregando dados de doação…');
    try {
      const data = await adminRequest('/api/doacoes', { signal });
      if (panel.isConnected) container.innerHTML = renderForm(data);
    } catch (error) {
      if (error.name !== 'AbortError' && panel.isConnected) {
        container.innerHTML = state(esc(error.message), { error: true, retry: true });
      }
    }
  }

  panel.addEventListener('click', (event) => {
    if (event.target.closest('[data-retry]')) load();
  });
  panel.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.target;
    const controls = form.querySelector('fieldset');
    const button = form.querySelector('[type="submit"]');
    if (button.disabled) return;
    const data = Object.fromEntries([...new FormData(form)].map(([field, value]) => [field, value.trim()]));
    controls.disabled = true;
    button.disabled = true;
    modalFeedback(form, 'Salvando dados de doação…', 'pending');
    try {
      const saved = await adminRequest('/api/doacoes', { method: 'PUT', data, signal });
      if (!panel.isConnected) return;
      for (const [field, persistedField] of Object.entries(fields)) {
        form.elements[field].value = saved[persistedField];
      }
      modalFeedback(form, 'Dados de doação salvos com sucesso.', 'success');
    } catch (error) {
      if (error.name !== 'AbortError' && panel.isConnected) modalFeedback(form, error.message);
    } finally {
      controls.disabled = false;
      button.disabled = false;
    }
  });
  load();
}
