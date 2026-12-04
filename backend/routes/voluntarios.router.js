import { Router } from 'express';
import {
  atualizarContatoVoluntarioController,
  atualizarHorarioVoluntarioController,
  atualizarInscricaoController,
  criarVoluntarioController,
  listarVoluntariosController,
  obterPerfilVoluntarioController,
  removerInscricaoController,
} from '../controllers/voluntarios.controller.js';
import { exigirAdmin, exigirVoluntario } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/', criarVoluntarioController);
router.post('/admin', exigirAdmin, criarVoluntarioController);
router.get('/', exigirAdmin, listarVoluntariosController);
router.get('/me', exigirVoluntario, obterPerfilVoluntarioController);
router.patch('/me', exigirVoluntario, atualizarContatoVoluntarioController);
router.put('/me/horarios', exigirVoluntario, atualizarHorarioVoluntarioController);
router.patch('/:id', exigirAdmin, atualizarInscricaoController);
router.delete('/:id', exigirAdmin, removerInscricaoController);

export default router;
