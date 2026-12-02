import { HttpError } from './http-error.js';

export const requireObject = (value: unknown): Record<string, unknown> => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        throw new HttpError(400, 'Body request harus berupa object JSON.');
    }

    return value as Record<string, unknown>;
};

export const parseId = (value: unknown): number => {
    if (
        typeof value !== 'number' &&
        (typeof value !== 'string' || !/^[1-9]\d*$/.test(value))
    ) {
        throw new HttpError(400, 'ID harus berupa bilangan bulat positif.');
    }

    const id = Number(value);
    if (!Number.isSafeInteger(id) || id < 1) {
        throw new HttpError(400, 'ID tidak valid.');
    }

    return id;
};

export const parseName = (value: unknown, label = 'Nama'): string => {
    if (typeof value !== 'string') {
        throw new HttpError(400, `${label} wajib berupa teks.`);
    }

    const name = value.trim();
    if (!name || name.length > 120) {
        throw new HttpError(400, `${label} wajib diisi dan maksimal 120 karakter.`);
    }

    return name;
};
