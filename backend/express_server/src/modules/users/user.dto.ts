import { parseEmail, parsePassword } from '../auth/auth.dto.js';
import { HttpError } from '../../utils/http-error.js';
import { parseName, requireObject } from '../../utils/validation.js';

export type UserRole = 'owner' | 'cashier';

export interface CreateOwnerInput {
    name: string;
    email: string;
    password: string;
}

export interface CreateUserInput extends CreateOwnerInput {
    role: UserRole;
}

export interface UpdateUserInput {
    name?: string;
    email?: string;
    password?: string;
    role?: UserRole;
}

const parseRole = (value: unknown): UserRole => {
    if (value !== 'owner' && value !== 'cashier') {
        throw new HttpError(400, 'Role harus owner atau cashier.');
    }

    return value;
};

export const parseCreateUser = (body: unknown): CreateUserInput => {
    const input = requireObject(body);
    return {
        name: parseName(input.name),
        email: parseEmail(input.email),
        password: parsePassword(input.password, 8),
        role: parseRole(input.role)
    };
};

export const parseCreateOwner = (body: unknown): CreateOwnerInput => {
    const input = requireObject(body);
    return {
        name: parseName(input.name),
        email: parseEmail(input.email),
        password: parsePassword(input.password, 8)
    };
};

export const parseUpdateUser = (body: unknown): UpdateUserInput => {
    const input = requireObject(body);
    const update: UpdateUserInput = {};

    if ('name' in input) update.name = parseName(input.name);
    if ('email' in input) update.email = parseEmail(input.email);
    if ('password' in input) update.password = parsePassword(input.password, 8);
    if ('role' in input) update.role = parseRole(input.role);

    if (Object.keys(update).length === 0) {
        throw new HttpError(400, 'Setidaknya satu field harus diperbarui.');
    }

    return update;
};
