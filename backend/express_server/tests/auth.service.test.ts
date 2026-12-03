import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import test from 'node:test';
import type { Prisma } from '@prisma/client';

import type { JwtService } from '../src/utils/jwt.js';

process.env.DATABASE_URL = 'mysql://test:test@127.0.0.1:3306/kaskita';
process.env.JWT_SECRET = 'test-secret-with-more-than-thirty-two-bytes';

const [{ AuthService }, { HttpError }] = await Promise.all([
    import('../src/modules/auth/auth.service.js'),
    import('../src/utils/http-error.js')
]);

const credentials = {
    email: 'account@example.com',
    password: 'correct-password'
};

const createAuthService = async (roleName: 'owner' | 'cashier' | 'Devloper') => {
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

test('owner login accepts an owner and returns a token', async () => {
    const authService = await createAuthService('owner');
    const result = await authService.loginOwner(credentials);

    assert.equal(result.token, 'test-token');
    assert.equal(result.user.role, 'owner');
});

test('cashier login rejects owner credentials', async () => {
    const authService = await createAuthService('owner');

    await assert.rejects(
        authService.login(credentials),
        (error: unknown) => error instanceof HttpError && error.statusCode === 401
    );
});

test('shared login accepts cashier accounts', async () => {
    const authService = await createAuthService('cashier');
    const result = await authService.login(credentials);

    assert.equal(result.user.role, 'cashier');
});

test('developer login accepts the database-only Devloper role', async () => {
    const authService = await createAuthService('Devloper');
    const result = await authService.loginDeveloper(credentials);

    assert.equal(result.user.role, 'Devloper');
    assert.equal(result.token, 'test-token');
});

test('developer login rejects accounts with other roles', async () => {
    const authService = await createAuthService('cashier');

    await assert.rejects(
        authService.loginDeveloper(credentials),
        (error: unknown) => error instanceof HttpError && error.statusCode === 401
    );
});
