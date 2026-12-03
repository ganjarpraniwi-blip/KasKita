import type { RequestHandler } from 'express';
import { HttpError } from '../utils/http-error.js';

export const requireRole = (...roles: string[]): RequestHandler => (req, _res, next) => {
    if (!req.user) {
        next(new HttpError(401, 'Pengguna belum terautentikasi.'));
        return;
    }

    const userRoleName = req.user.role.toLowerCase();

    if (!roles.some((role) => role.toLowerCase() === userRoleName)) {
        next(new HttpError(403, 'Akses tidak diizinkan.'));
        return;
    }

    next();
};

export const requireOwner = requireRole('owner');
export const requireOwnerOrDeveloper = requireRole('owner', 'devloper');
export const requireCashierOrDeveloper = requireRole('cashier', 'devloper');