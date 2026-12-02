import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import test from 'node:test';
import type { Prisma } from '@prisma/client';

import { AuthService } from '../src/modules/auth/auth.service.js';
import type { JwtService } from '../src/utils/jwt.js';
import { HttpError } from '../src/utils/http-error.js';

const credentials = {
    email: 'owner@example.com',
    password: 'correct-password'
};

const createAuthService = async (roleName: 'owner' | 'cashier') => {
    const user: Prisma.UserGetPayload<{ include: { role: true } }> = {
        id: 1,
        name: 'Test User',
        email: credentials.email,
        password: await bcrypt.hash(credentials.password, 4),
        roleId: 1,
        createdAt: null,
        role: {
            id: 1,
            name: roleName,
            description: null,
            createdAt: null
        }
    };

    const repository = {
        findByEmail: async () => user,
        createCashier: async ({
            name,
            email
        }: {
            name: string;
            email: string;
            password: string;
        }) => ({
            id: 2,
            name,
            email,
            role: 'cashier'
        }),
        findById: async () => ({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role.name
        })
    };
    const tokenService: JwtService = {
        generateToken: () => 'test-token',
        verifyToken: () => user.id
    };

    return new AuthService(repository, tokenService);
};

test('owner login accepts an owner and returns an authentication token', async () => {
    const authService = await createAuthService('owner');
    const result = await authService.loginOwner(credentials);

    assert.equal(result.token, 'test-token');
    assert.equal(result.user.role, 'owner');
});

test('owner login rejects cashier credentials without issuing a token', async () => {
    const authService = await createAuthService('cashier');

    await assert.rejects(
        authService.loginOwner(credentials),
        (error: unknown) => error instanceof HttpError && error.statusCode === 401
    );
});

test('shared login continues to accept cashier accounts', async () => {
    const authService = await createAuthService('cashier');
    const result = await authService.login(credentials);

    assert.equal(result.user.role, 'cashier');
});
