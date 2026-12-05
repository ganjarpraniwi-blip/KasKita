import { HttpError } from '../../utils/http-error.js';
import { requireObject } from '../../utils/validation.js';

export interface LoginInput {
    email: string;
    password: string;
}

export const parseEmail = (value: unknown): string => {
    if (typeof value !== 'string') {
        throw new HttpError(400, 'Email is required.');
    }

    const email = value.trim().toLowerCase();
    if (
        email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
        throw new HttpError(400, 'Invalid email format.');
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
                ? 'Password must be at least 8 characters and no more than 72 bytes.'
                : 'Password is required and must be no more than 72 bytes.'
        );
    }

    return value;
};

export const parseLogin = (body: unknown): LoginInput => {
    const input = requireObject(body);

    return {
        email: parseEmail(input.email),
        password: parsePassword(input.password)
    };
};
