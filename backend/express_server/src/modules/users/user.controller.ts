import type { RequestHandler } from 'express';

import { userService } from './user.service.js';
import { parseCreateUser, parseUpdateUser } from './user.dto.js';
import { HttpError } from '../../utils/http-error.js';
import { parseId } from '../../utils/validation.js';
import { sendSuccess } from '../../utils/response.js';

export const getUsers: RequestHandler = async (req, res) => {
    if (!req.user) {
        throw new HttpError(401, 'Pengguna belum terautentikasi.');
    }

    sendSuccess(
        res,
        200,
        'Berhasil mengambil data pengguna.',
        await userService.getAll(req.user.role)
    );
};

export const getUser: RequestHandler = async (req, res) => {
    if (!req.user) {
        throw new HttpError(401, 'Pengguna belum terautentikasi.');
    }

    const user = await userService.getById(parseId(req.params.id), req.user.role);
    if (!user) {
        throw new HttpError(404, 'Pengguna tidak ditemukan.');
    }

    sendSuccess(res, 200, 'Berhasil mengambil data pengguna.', user);
};

export const createUser: RequestHandler = async (req, res) => {
    if (!req.user) {
        throw new HttpError(401, 'Pengguna belum terautentikasi.');
    }

    const user = await userService.create(parseCreateUser(req.body), req.user.role);
    sendSuccess(res, 201, 'Pengguna berhasil dibuat.', user);
};

export const updateUser: RequestHandler = async (req, res) => {
    if (!req.user) {
        throw new HttpError(401, 'Pengguna belum terautentikasi.');
    }

    const user = await userService.update(
        parseId(req.params.id),
        parseUpdateUser(req.body),
        req.user.role
    );
    sendSuccess(res, 200, 'Pengguna berhasil diperbarui.', user);
};

export const deleteUser: RequestHandler = async (req, res) => {
    if (!req.user) {
        throw new HttpError(401, 'Pengguna belum terautentikasi.');
    }

    const user = await userService.delete(
        parseId(req.params.id),
        req.user.id,
        req.user.role
    );
    sendSuccess(res, 200, 'Pengguna berhasil dihapus.', user);
};
