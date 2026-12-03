import { Router } from 'express';

import { authenticate } from '../../middlewares/auth.middleware.js';
import {
    requireOwnerOrDeveloper,
    requireRole
} from '../../middlewares/role.middleware.js';
import {
    createCategory,
    deleteCategory,
    getCategory,
    getCategories,
    getTransactionTypes,
    updateCategory
} from './category.controller.js';

const router = Router();

router.use(authenticate, requireRole('cashier', 'owner', 'devloper'));
router.get('/types', getTransactionTypes);
router.get('/', getCategories);
router.get('/:id', getCategory);
router.post('/', requireOwnerOrDeveloper, createCategory);
router.put('/:id', requireOwnerOrDeveloper, updateCategory);
router.delete('/:id', requireOwnerOrDeveloper, deleteCategory);

export default router;
