import { Router } from 'express';
import {
  criarContaPrestacaoController,
  deletarContaPrestacaoController,
  listarContasPrestacaoController,
} from '../controllers/contas.controller.js';
import { autenticarSeInformado, exigirAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', autenticarSeInformado, listarContasPrestacaoController);
router.post('/', exigirAdmin, criarContaPrestacaoController);
router.delete('/:id', exigirAdmin, deletarContaPrestacaoController);

export default router;
