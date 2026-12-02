import { Router } from 'express';

import { authenticate } from '../../middlewares/auth.middleware.js';
import { requireOwner } from '../../middlewares/role.middleware.js';
import { createUser, deleteUser, getUsers, updateUser } from './user.controller.js';

const router = Router();

router.use(authenticate, requireOwner);
router.get('/', getUsers);
router.post('/', createUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

export default router;
