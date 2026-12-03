import { Router } from 'express';

import { authenticate } from '../../middlewares/auth.middleware.js';
import { requireCashierOrDeveloper } from '../../middlewares/role.middleware.js';
import { uploadReceipt, verifyReceiptSignature } from '../../middlewares/upload.middleware.js';
import {
    createTransaction,
    deleteTransaction,
    getTransactionById,
    getTransactions,
    updateTransaction
} from './transaction.controller.js';

const router = Router();

router.use(authenticate, requireCashierOrDeveloper);
router.get('/', getTransactions);
router.get('/:id', getTransactionById);
router.post('/', uploadReceipt, verifyReceiptSignature, createTransaction);
router.put('/:id', uploadReceipt, verifyReceiptSignature, updateTransaction);
router.delete('/:id', deleteTransaction);

export default router;
