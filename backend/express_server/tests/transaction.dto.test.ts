import assert from 'node:assert/strict';
import test from 'node:test';

import { parseTransactionInput } from '../src/modules/transactions/transaction.dto.js';

test('transaction input accepts decimal strings and nullable description', () => {
    assert.deepEqual(
        parseTransactionInput({
            category_id: '2',
            amount: '12500.50',
            description: '  Belanja stok  '
        }),
        {
            categoryId: 2,
            amount: '12500.50',
            description: 'Belanja stok',
            transactionDate: undefined
        }
    );
});

test('transaction amount rejects negative, zero, excess precision, and overflow', () => {
    for (const amount of ['-1', '0', '12.345', '12345678901234']) {
        assert.throws(
            () => parseTransactionInput({ category_id: 1, amount }),
            /Nominal/
        );
    }
});

test('transaction IDs and date strings are validated', () => {
    assert.throws(
        () => parseTransactionInput({ category_id: '0', amount: '1' }),
        /Kategori/
    );
    assert.throws(
        () =>
            parseTransactionInput({
                category_id: 1,
                amount: '1',
                transaction_date: 'not-a-date'
            }),
        /Tanggal transaksi/
    );
});
