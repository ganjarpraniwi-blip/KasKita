import assert from 'node:assert/strict';
import test from 'node:test';

import { parseCategoryInput } from '../src/modules/categories/category.dto.js';

test('category input accepts numeric and string transaction type IDs', () => {
    assert.deepEqual(parseCategoryInput({ name: '  Makanan  ', typeId: 2 }), {
        name: 'Makanan',
        typeId: 2
    });
    assert.deepEqual(parseCategoryInput({ name: 'Transportasi', typeId: '3' }), {
        name: 'Transportasi',
        typeId: 3
    });
});

test('category input rejects invalid transaction type IDs', () => {
    for (const typeId of [0, -1, 1.5, '0', 'invalid', null]) {
        assert.throws(() => parseCategoryInput({ name: 'Makanan', typeId }), /ID/);
    }
});
