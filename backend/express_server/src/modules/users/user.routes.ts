import { Router } from 'express';

import { authenticate } from '../../middlewares/auth.middleware.js';
import { requireOwnerOrDeveloper } from '../../middlewares/role.middleware.js';
import { createUser, deleteUser, getUser, getUsers, updateUser } from './user.controller.js';

const router = Router();

router.use(authenticate, requireOwnerOrDeveloper);
router.get('/', getUsers);
router.get('/:id', getUser);
router.post('/', createUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

export default router;
