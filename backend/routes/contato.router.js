import { Router } from 'express';
import {
  enviarMensagemContatoController,
  listarMensagensContatoController,
  removerMensagemContatoController,
} from '../controllers/contato.controller.js';
import { exigirAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', exigirAdmin, listarMensagensContatoController);
router.delete('/:id', exigirAdmin, removerMensagemContatoController);
router.post('/', enviarMensagemContatoController);

export default router;
