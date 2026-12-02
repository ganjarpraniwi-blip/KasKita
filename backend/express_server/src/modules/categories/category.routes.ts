import { Router } from 'express';

import { authenticate } from '../../middlewares/auth.middleware.js';
import { requireOwner } from '../../middlewares/role.middleware.js';
import {
    createCategory,
    deleteCategory,
    getCategories,
    getTransactionTypes,
    updateCategory
} from './category.controller.js';

const router = Router();

router.use(authenticate);
router.get('/types', getTransactionTypes);
router.get('/', getCategories);
router.post('/', requireOwner, createCategory);
router.put('/:id', requireOwner, updateCategory);
router.delete('/:id', requireOwner, deleteCategory);

export default router;
