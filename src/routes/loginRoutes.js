import { Router } from 'express';
import { credentials, login, register, deleteAccount } from '../controllers/loginControllers.js';

const router = Router();
router.get('/', (_req, res) => res.send('Enter credentials'));
router.get('/create', (_req, res) => res.send('Enter credentials'));
router.post('/', credentials, login);
router.post(['/create', '/create/:id'], credentials, register);
router.delete('/:id', credentials, deleteAccount);

export default router;
