import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';

process.env.DATABASE_URL = 'mysql://test:test@127.0.0.1:3306/kaskita';
process.env.JWT_SECRET = 'test-secret-with-more-than-thirty-two-bytes';

const [{ default: app }, { authService }, { userService }] = await Promise.all([
    import('../src/app.js'),
    import('../src/modules/auth/auth.service.js'),
    import('../src/modules/users/user.service.js')
]);

test('cashier tokens are denied on owner-only category and user routes', async () => {
    const originalAuthenticate = authService.authenticate;
    const originalOwnerLogin = authService.loginOwner;
    const originalCreateUser = userService.create;

    authService.authenticate = async (token) => ({
        id: token === 'owner-token' ? 1 : 2,
        email: token === 'owner-token' ? 'owner@example.com' : 'cashier@example.com',
        role: token === 'owner-token' ? 'owner' : 'cashier'
    });
    authService.loginOwner = async () => ({
        token: 'owner-token',
        user: {
            id: 1,
            name: 'Owner',
            email: 'owner@example.com',
            role: 'owner'
        }
    });
    userService.create = async (input) => ({
        id: 3,
        name: input.name,
        email: input.email,
        role: {
            id: 1,
            name: input.role,
            description: null
        },
        createdAt: null
    });

    const server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');

    try {
        const address = server.address();
        assert.ok(address && typeof address !== 'string');
        const baseUrl = `http://127.0.0.1:${address.port}`;
        const cashierHeaders = { Authorization: 'Bearer cashier-token' };

        const ownerLogin = await fetch(`${baseUrl}/api/auth/owner/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'owner@example.com', password: 'owner-password' })
        });
        assert.equal(ownerLogin.status, 200);
        assert.equal((await ownerLogin.json()).data.role, 'owner');

        const ownerRegistrationBody = JSON.stringify({
            name: 'Owner Baru',
            email: 'owner-baru@example.com',
            password: 'rahasia123',
            role: 'cashier'
        });
        const unauthenticatedRegistration = await fetch(`${baseUrl}/api/auth/owner/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: ownerRegistrationBody
        });
        assert.equal(unauthenticatedRegistration.status, 401);

        const cashierRegistration = await fetch(`${baseUrl}/api/auth/owner/register`, {
            method: 'POST',
            headers: { ...cashierHeaders, 'Content-Type': 'application/json' },
            body: ownerRegistrationBody
        });
        assert.equal(cashierRegistration.status, 403);

        const ownerRegistration = await fetch(`${baseUrl}/api/auth/owner/register`, {
            method: 'POST',
            headers: { Authorization: 'Bearer owner-token', 'Content-Type': 'application/json' },
            body: ownerRegistrationBody
        });
        assert.equal(ownerRegistration.status, 201);
        assert.equal((await ownerRegistration.json()).data.role.name, 'owner');

        const cashierUsers = await fetch(`${baseUrl}/api/users`, { headers: cashierHeaders });
        assert.equal(cashierUsers.status, 403);

        const cashierCategory = await fetch(`${baseUrl}/api/categories`, {
            method: 'POST',
            headers: { ...cashierHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Bahan Baku', typeId: 1 })
        });
        assert.equal(cashierCategory.status, 403);
    } finally {
        authService.authenticate = originalAuthenticate;
        authService.loginOwner = originalOwnerLogin;
        userService.create = originalCreateUser;
        await new Promise<void>((resolve, reject) => {
            server.close((error) => (error ? reject(error) : resolve()));
        });
    }
});
