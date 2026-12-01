import assert from 'node:assert/strict';
import test from 'node:test';

import { parseLogin, parseRegistration } from '../src/modules/auth/auth.dto.js';

test('public registration ignores client-supplied role fields', () => {
    const input = parseRegistration({
        name: '  Kasir  ',
        email: '  CASHIER@EXAMPLE.COM ',
        password: 'strong-password-123',
        role: 'owner',
        role_id: 1
    });

    assert.deepEqual(input, {
        name: 'Kasir',
        email: 'cashier@example.com',
        password: 'strong-password-123'
    });
    assert.equal('role' in input, false);
});

test('registration rejects passwords exceeding bcrypt byte limit', () => {
    assert.throws(
        () =>
            parseRegistration({
                name: 'Cashier',
                email: 'cashier@example.com',
                password: 'a'.repeat(73)
            }),
        /maksimal 72 byte/
    );
});

test('login normalizes email while accepting existing shorter passwords', () => {
    assert.deepEqual(parseLogin({ email: ' OWNER@EXAMPLE.COM ', password: 'oldpass' }), {
        email: 'owner@example.com',
        password: 'oldpass'
    });
});
