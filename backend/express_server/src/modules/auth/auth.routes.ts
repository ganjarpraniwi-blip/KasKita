import { Router } from 'express';
import rateLimit from 'express-rate-limit';

import { authenticate } from '../../middlewares/auth.middleware.js';
import { requireOwner } from '../../middlewares/role.middleware.js';
import { login, ownerLogin, ownerRegister, register } from './auth.controller.js';

const router = Router();
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Terlalu banyak percobaan autentikasi. Coba lagi beberapa saat.'
    }
});

router.post('/register', loginLimiter, register);
router.post('/owner/register', authenticate, requireOwner, ownerRegister);
router.post('/owner/login', loginLimiter, ownerLogin);
router.post('/login', loginLimiter, login);

export default router;
