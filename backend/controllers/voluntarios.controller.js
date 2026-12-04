import {
  atualizarContatoVoluntario,
  atualizarHorarioVoluntario,
  cadastrarVoluntario,
  excluirInscricao,
  obterVoluntarios,
  obterPerfilVoluntario,
  salvarInscricao,
} from '../services/voluntarios.service.js';

export async function criarVoluntarioController(req, res) {
  try {
    const voluntario = await cadastrarVoluntario(
      req.body,
      req.path !== "/admin",
    );
    res.status(201).json({ sucesso: true, data: voluntario });
  } catch (err) {
    const status = err.status || 500;
    const message = err.status ? err.message : 'Erro ao cadastrar voluntário.';

    if (err.code === '23505') {
      return res.status(409).json({ sucesso: false, message: 'E-mail já cadastrado.' });
    }

    res.status(status).json({ sucesso: false, message });
  }
}

export async function listarVoluntariosController(req, res) {
  try {
    const voluntarios = await obterVoluntarios();
    res.set('Cache-Control', 'no-store').json({ sucesso: true, data: voluntarios });
  } catch (err) {
    res.status(500).json({ sucesso: false, message: 'Erro ao buscar voluntários.' });
  }
}

export async function atualizarInscricaoController(req, res) {
  try {
    const inscricao = await salvarInscricao(req.params.id, req.body);
    res.set('Cache-Control', 'no-store').json({ sucesso: true, data: inscricao });
  } catch (err) {
    const message = err.status ? err.message : 'Erro ao atualizar inscrição.';
    res.status(err.status || 500).json({ sucesso: false, message });
  }
}

export async function removerInscricaoController(req, res) {
  try {
    await excluirInscricao(req.params.id);
    res.status(204).send();
  } catch (err) {
    const message = err.status ? err.message : 'Erro ao remover inscrição.';
    res.status(err.status || 500).json({ sucesso: false, message });
  }
}

export async function obterPerfilVoluntarioController(req, res) {
  try {
    const perfil = await obterPerfilVoluntario(req.auth);
    res.set('Cache-Control', 'no-store').json({ sucesso: true, data: perfil });
  } catch {
    res.status(500).json({ sucesso: false, message: 'Erro ao buscar o perfil do voluntário.' });
  }
}

export async function atualizarHorarioVoluntarioController(req, res) {
  try {
    const perfil = await atualizarHorarioVoluntario(req.auth, req.body);
    res.set('Cache-Control', 'no-store').json({ sucesso: true, data: perfil });
  } catch (err) {
    const message = err.status ? err.message : 'Erro ao salvar o horário.';
    res.status(err.status || 500).json({ sucesso: false, message });
  }
}

export async function atualizarContatoVoluntarioController(req, res) {
  try {
    const perfil = await atualizarContatoVoluntario(req.auth, req.body);
    res.set('Cache-Control', 'no-store').json({ sucesso: true, data: perfil });
  } catch (err) {
    const message = err.status ? err.message : 'Erro ao atualizar os dados de contato.';
    res.status(err.status || 500).json({ sucesso: false, message });
  }
}
