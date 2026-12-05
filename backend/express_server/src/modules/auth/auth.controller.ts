import type { RequestHandler } from 'express';

import { authService } from './auth.service.js';
import { parseLogin } from './auth.dto.js';
import { sendSuccess } from '../../utils/response.js';

export const login: RequestHandler = async (req, res) => {
    const result = await authService.login(parseLogin(req.body));
    res.status(200).json({
        success: true,
        message: 'Signed in successfully.',
        token: result.token,
        data: result.user
    });
};

export const ownerLogin: RequestHandler = async (req, res) => {
    const result = await authService.loginOwner(parseLogin(req.body));
    res.status(200).json({
        success: true,
        message: 'Owner signed in successfully.',
        token: result.token,
        data: result.user
    });
};

export const developerLogin: RequestHandler = async (req, res) => {
    const result = await authService.loginDeveloper(parseLogin(req.body));
    res.status(200).json({
        success: true,
        message: 'Developer signed in successfully.',
        token: result.token,
        data: result.user
    });
};
