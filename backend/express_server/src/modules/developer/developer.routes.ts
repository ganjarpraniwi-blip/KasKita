import { Router } from 'express';

import { authenticate } from '../../middlewares/auth.middleware.js';
import { requireRole } from '../../middlewares/role.middleware.js';
import {
    createPermission,
    createReceipt,
    createRole,
    createRolePermission,
    createTransactionType,
    deletePermission,
    deleteReceipt,
    deleteRole,
    deleteRolePermission,
    deleteTransactionType,
    getPermissions,
    getPermission,
    getReceipt,
    getReceipts,
    getRole,
    getRolePermission,
    getRolePermissions,
    getRoles,
    getTransactionTypes,
    getTransactionType,
    updatePermission,
    updateReceipt,
    updateRole,
    updateRolePermission,
    updateTransactionType
} from './developer.controller.js';

const router = Router();

router.use(authenticate, requireRole('devloper'));

router.route('/roles').get(getRoles).post(createRole);
router.route('/roles/:id').get(getRole).put(updateRole).delete(deleteRole);

router.route('/permissions').get(getPermissions).post(createPermission);
router.route('/permissions/:id').get(getPermission).put(updatePermission).delete(deletePermission);

router.route('/role-permissions').get(getRolePermissions).post(createRolePermission);
router
    .route('/role-permissions/:roleId/:permissionId')
    .get(getRolePermission)
    .put(updateRolePermission)
    .delete(deleteRolePermission);

router.route('/transaction-types').get(getTransactionTypes).post(createTransactionType);
router
    .route('/transaction-types/:id')
    .get(getTransactionType)
    .put(updateTransactionType)
    .delete(deleteTransactionType);

router.route('/receipts').get(getReceipts).post(createReceipt);
router.route('/receipts/:id').get(getReceipt).put(updateReceipt).delete(deleteReceipt);

export default router;
