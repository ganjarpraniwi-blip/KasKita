import { Router } from 'express';
import rateLimit from 'express-rate-limit';

import { developerLogin, login, ownerLogin } from './auth.controller.js';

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

router.post('/owner/login', loginLimiter, ownerLogin);
router.post('/devloper/login', loginLimiter, developerLogin);
router.post('/login', loginLimiter, login);

export default router;
