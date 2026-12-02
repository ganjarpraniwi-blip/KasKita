import type { RequestHandler } from 'express';

import { authService } from './auth.service.js';
import { parseLogin, parseRegistration } from './auth.dto.js';
import { userService } from '../users/user.service.js';
import { parseCreateOwner } from '../users/user.dto.js';
import { sendSuccess } from '../../utils/response.js';
import { HttpError } from '../../utils/http-error.js';

export const register: RequestHandler = async (req, res) => {
    const user = await authService.register(parseRegistration(req.body));
    sendSuccess(res, 201, 'Registrasi berhasil. Akun dibuat sebagai cashier.', user);
};

export const login: RequestHandler = async (req, res) => {
    const result = await authService.login(parseLogin(req.body));
    res.status(200).json({
        success: true,
        message: 'Login berhasil.',
        token: result.token,
        data: result.user
    });
};

export const ownerLogin: RequestHandler = async (req, res) => {
    const result = await authService.loginOwner(parseLogin(req.body));
    res.status(200).json({
        success: true,
        message: 'Login owner berhasil.',
        token: result.token,
        data: result.user
    });
};

export const ownerRegister: RequestHandler = async (req, res) => {
    if (req.user && req.user.role !== 'owner') {
        throw new HttpError(403, 'Akses tidak diizinkan.');
    }

    const input = parseCreateOwner(req.body);
    const user = req.user
        ? await userService.create({ ...input, role: 'owner' })
        : await userService.createInitialOwner(input);
    sendSuccess(res, 201, 'Registrasi akun owner berhasil.', user);
};
