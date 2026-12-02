import type { RequestHandler } from 'express';

import { authService } from '../modules/auth/auth.service.js';
import { HttpError } from '../utils/http-error.js';

export const authenticate: RequestHandler = async (req, _res, next) => {
    try {
        const match = /^Bearer\s+(.+)$/i.exec(req.headers.authorization ?? '');
        const token = match?.[1];
        if (!token) {
            throw new HttpError(401, 'Token autentikasi diperlukan.');
        }

        req.user = await authService.authenticate(token);
        next();
    } catch (error) {
        next(error);
    }
};

export const authenticateIfProvided: RequestHandler = async (req, res, next) => {
    if (!req.headers.authorization) {
        next();
        return;
    }

    await authenticate(req, res, next);
};