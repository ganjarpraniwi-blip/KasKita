import type { RequestHandler } from 'express';
import { HttpError } from '../utils/http-error.js';

export const requireRole = (...roles: string[]): RequestHandler => (req, _res, next) => {
    if (!req.user) {
        next(new HttpError(401, 'Pengguna belum terautentikasi.'));
        return;
    }

    const userRoleName = typeof req.user.role === 'string' 
        ? req.user.role 
        : (req.user.role as { name?: string })?.name;

    if (!userRoleName || !roles.includes(userRoleName)) {
        next(new HttpError(403, 'Akses tidak diizinkan.'));
        return;
    }

    next();
};

export const requireOwner = requireRole('owner');