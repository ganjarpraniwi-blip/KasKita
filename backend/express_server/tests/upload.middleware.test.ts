import assert from 'node:assert/strict';
import test from 'node:test';

import { isSupportedReceiptBuffer } from '../src/middlewares/upload.middleware.js';

test('receipt signature validation accepts JPEG and PNG headers only', () => {
    assert.equal(isSupportedReceiptBuffer(Buffer.from([0xff, 0xd8, 0xff, 0x00])), true);
    assert.equal(
        isSupportedReceiptBuffer(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
        true
    );
    assert.equal(isSupportedReceiptBuffer(Buffer.from('not an image')), false);
    assert.equal(isSupportedReceiptBuffer(Buffer.from([0xff, 0xd8])), false);
});
