import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';

process.env.DATABASE_URL = 'mysql://test:test@127.0.0.1:3306/kaskita';
process.env.JWT_SECRET = 'test-secret-with-more-than-thirty-two-bytes';

const [{ default: app }, { authService }, { developerService }, { transactionService }, { userService }] =
    await Promise.all([
        import('../src/app.js'),
        import('../src/modules/auth/auth.service.js'),
        import('../src/modules/developer/developer.service.js'),
        import('../src/modules/transactions/transaction.service.js'),
        import('../src/modules/users/user.service.js')
    ]);

test('developer has a dedicated login and exclusive developer CRUD routes', async () => {
    const originalAuthenticate = authService.authenticate;
    const originalOwnerLogin = authService.loginOwner;
    const originalDeveloperLogin = authService.loginDeveloper;
    const originalListRoles = developerService.listRoles;
    const originalGetUsers = userService.getAll;
    const originalGetTransactions = transactionService.getAll;

    authService.authenticate = async (token) => {
        const role =
            token === 'devloper-token'
                ? 'Devloper'
                : token === 'owner-token'
                  ? 'owner'
                  : 'cashier';
        return { id: 1, email: `${role}@example.com`, role };
    };
    authService.loginOwner = async () => ({
        token: 'owner-token',
        user: { id: 1, name: 'Owner', email: 'owner@example.com', role: 'owner' }
    });
    authService.loginDeveloper = async () => ({
        token: 'devloper-token',
        user: { id: 2, name: 'Devloper', email: 'devloper@example.com', role: 'Devloper' }
    });
    developerService.listRoles = async () => [{ id: 1, name: 'cashier', description: null }];
    userService.getAll = async (role) => [{ id: 1, role }];
    transactionService.getAll = async () => [];

    const server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');

    try {
        const address = server.address();
        assert.ok(address && typeof address !== 'string');
        const baseUrl = `http://127.0.0.1:${address.port}`;

        const developerLogin = await fetch(`${baseUrl}/api/auth/devloper/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'devloper@example.com', password: 'secure-password' })
        });
        assert.equal(developerLogin.status, 200);
        assert.equal((await developerLogin.json()).data.role, 'Devloper');

        const removedSignup = await fetch(`${baseUrl}/api/auth/register`, { method: 'POST' });
        assert.equal(removedSignup.status, 404);
        const removedOwnerSignup = await fetch(`${baseUrl}/api/auth/owner/register`, {
            method: 'POST'
        });
        assert.equal(removedOwnerSignup.status, 404);

        const ownerDeveloperApi = await fetch(`${baseUrl}/api/developer/roles`, {
            headers: { Authorization: 'Bearer owner-token' }
        });
        assert.equal(ownerDeveloperApi.status, 403);

        const cashierDeveloperApi = await fetch(`${baseUrl}/api/developer/roles`, {
            headers: { Authorization: 'Bearer cashier-token' }
        });
        assert.equal(cashierDeveloperApi.status, 403);

        const developerApi = await fetch(`${baseUrl}/api/developer/roles`, {
            headers: { Authorization: 'Bearer devloper-token' }
        });
        assert.equal(developerApi.status, 200);

        const createDeveloperRole = await fetch(`${baseUrl}/api/developer/roles`, {
            method: 'POST',
            headers: {
                Authorization: 'Bearer devloper-token',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name: 'Devloper' })
        });
        assert.equal(createDeveloperRole.status, 409);

        const ownerTransactions = await fetch(`${baseUrl}/api/transactions`, {
            headers: { Authorization: 'Bearer owner-token' }
        });
        assert.equal(ownerTransactions.status, 200);

        const ownerUsers = await fetch(`${baseUrl}/api/users`, {
            headers: { Authorization: 'Bearer owner-token' }
        });
        assert.equal(ownerUsers.status, 200);

        const cashierUsers = await fetch(`${baseUrl}/api/users`, {
            headers: { Authorization: 'Bearer cashier-token' }
        });
        assert.equal(cashierUsers.status, 403);

        const attemptCreateDeveloper = await fetch(`${baseUrl}/api/users`, {
            method: 'POST',
            headers: {
                Authorization: 'Bearer devloper-token',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: 'New Devloper',
                email: 'new-devloper@example.com',
                password: 'secure-password',
                role: 'devloper'
            })
        });
        assert.equal(attemptCreateDeveloper.status, 400);
    } finally {
        authService.authenticate = originalAuthenticate;
        authService.loginOwner = originalOwnerLogin;
        authService.loginDeveloper = originalDeveloperLogin;
        developerService.listRoles = originalListRoles;
        userService.getAll = originalGetUsers;
        transactionService.getAll = originalGetTransactions;
        await new Promise<void>((resolve, reject) => {
            server.close((error) => (error ? reject(error) : resolve()));
        });
    }
});
