import { HttpError } from '../../utils/http-error.js';
import { parseName, requireObject } from '../../utils/validation.js';

export interface RegisterInput {
    name: string;
    email: string;
    password: string;
}

export interface LoginInput {
    email: string;
    password: string;
}

export const parseEmail = (value: unknown): string => {
    if (typeof value !== 'string') {
        throw new HttpError(400, 'Email wajib diisi.');
    }

    const email = value.trim().toLowerCase();
    if (
        email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
        throw new HttpError(400, 'Format email tidak valid.');
    }

    return email;
};

export const parsePassword = (value: unknown, minimumLength = 1): string => {
    if (
        typeof value !== 'string' ||
        value.length < minimumLength ||
        Buffer.byteLength(value, 'utf8') > 72
    ) {
        throw new HttpError(
            400,
            minimumLength > 1
                ? 'Password minimal 8 karakter dan maksimal 72 byte.'
                : 'Password wajib diisi dan maksimal 72 byte.'
        );
    }

    return value;
};

export const parseRegistration = (body: unknown): RegisterInput => {
    const input = requireObject(body);
    const password = parsePassword(input.password, 8);

    return {
        name: parseName(input.name),
        email: parseEmail(input.email),
        password
    };
};

export const parseLogin = (body: unknown): LoginInput => {
    const input = requireObject(body);

    return {
        email: parseEmail(input.email),
        password: parsePassword(input.password)
    };
};
