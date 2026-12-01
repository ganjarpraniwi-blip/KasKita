import type { ErrorRequestHandler } from 'express';
import multer from 'multer';
import { Prisma } from '@prisma/client';

import { HttpError } from '../utils/http-error.js';

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
    if (res.headersSent) {
        return;
    }

    if (error instanceof HttpError) {
        res.status(error.statusCode).json({ success: false, message: error.message });
        return;
    }

    if (error instanceof multer.MulterError) {
        const statusCode = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
        res.status(statusCode).json({
            success: false,
            message:
                statusCode === 413
                    ? 'Ukuran receipt maksimal 2 MB.'
                    : 'Upload receipt tidak valid.'
        });
        return;
    }

    if (
        typeof error === 'object' &&
        error !== null &&
        'status' in error &&
        typeof error.status === 'number' &&
        error.status >= 400 &&
        error.status < 500
    ) {
        const statusCode = error.status;
        const message =
            statusCode === 413
                ? 'Ukuran request terlalu besar.'
                : statusCode === 400
                  ? 'Request tidak valid.'
                  : 'Request ditolak.';
        res.status(statusCode).json({ success: false, message });
        return;
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
            res.status(409).json({ success: false, message: 'Data dengan nilai tersebut sudah ada.' });
            return;
        }

        if (error.code === 'P2025') {
            res.status(404).json({ success: false, message: 'Data tidak ditemukan.' });
            return;
        }

        if (error.code === 'P2003') {
            res.status(409).json({
                success: false,
                message: 'Data masih digunakan oleh catatan lain dan tidak dapat dihapus.'
            });
            return;
        }

        if (error.code === 'P2034') {
            res.status(409).json({
                success: false,
                message: 'Data berubah bersamaan. Silakan coba kembali.'
            });
            return;
        }
    }

    console.error('Unhandled API error:', error);
    res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan pada server.'
    });
};
