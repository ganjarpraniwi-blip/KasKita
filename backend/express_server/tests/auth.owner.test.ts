import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';

process.env.DATABASE_URL = 'mysql://test:test@127.0.0.1:3306/kaskita';
process.env.JWT_SECRET = 'test-secret-with-more-than-thirty-two-bytes';

const { default: app } = await import('../src/app.js');

test('developer login and developer API are no longer available', async () => {
    const server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');

    try {
        const address = server.address();
        assert.ok(address && typeof address !== 'string');
        const baseUrl = `http://127.0.0.1:${address.port}`;

        const developerLogin = await fetch(`${baseUrl}/api/auth/devloper/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'developer@example.com', password: 'secure-password' })
        });
        assert.equal(developerLogin.status, 404);

        const developerApi = await fetch(`${baseUrl}/api/developer/roles`);
        assert.equal(developerApi.status, 404);

    } finally {
        await new Promise<void>((resolve, reject) => {
            server.close((error) => (error ? reject(error) : resolve()));
        });
    }
});
