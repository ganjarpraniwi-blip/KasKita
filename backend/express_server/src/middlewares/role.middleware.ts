import type { RequestHandler } from 'express';
import type { UserRole } from '@prisma/client';

import { HttpError } from '../utils/http-error.js';

export const requireRole = (...roles: UserRole[]): RequestHandler => (req, _res, next) => {
    if (!req.user) {
        next(new HttpError(401, 'Pengguna belum terautentikasi.'));
        return;
    }

    if (!roles.includes(req.user.role)) {
        next(new HttpError(403, 'Akses tidak diizinkan.'));
        return;
    }

    next();
};

export const requireOwner = requireRole('owner');