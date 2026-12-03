import { prisma } from '../../config/database.js';
import { HttpError } from '../../utils/http-error.js';
import type {
    NamedRecordInput,
    NamedRecordUpdate,
    ReceiptInput,
    ReceiptUpdate,
    RolePermissionInput
} from './developer.dto.js';

const reservedDeveloperRole = 'devloper';

const rejectDeveloperRoleMutation = (name: string): void => {
    if (name.toLowerCase() === reservedDeveloperRole) {
        throw new HttpError(409, 'Role devloper hanya dapat dibuat dan dikelola langsung di database.');
    }
};

export class DeveloperRepository {
    listRoles() {
        return prisma.role.findMany({ orderBy: { id: 'asc' } });
    }

    findRole(id: number) {
        return prisma.role.findUnique({ where: { id } });
    }

    createRole(data: NamedRecordInput) {
        rejectDeveloperRoleMutation(data.name);
        return prisma.role.create({ data });
    }

    async updateRole(id: number, data: NamedRecordUpdate) {
        const existing = await prisma.role.findUnique({ where: { id } });
        if (!existing) throw new HttpError(404, 'Role tidak ditemukan.');
        rejectDeveloperRoleMutation(existing.name);
        if (data.name) rejectDeveloperRoleMutation(data.name);
        return prisma.role.update({ where: { id }, data });
    }

    async deleteRole(id: number) {
        const existing = await prisma.role.findUnique({ where: { id } });
        if (!existing) throw new HttpError(404, 'Role tidak ditemukan.');
        rejectDeveloperRoleMutation(existing.name);
        return prisma.role.delete({ where: { id } });
    }

    listPermissions() {
        return prisma.permission.findMany({ orderBy: { id: 'asc' } });
    }

    findPermission(id: number) {
        return prisma.permission.findUnique({ where: { id } });
    }

    createPermission(data: NamedRecordInput) {
        return prisma.permission.create({ data });
    }

    updatePermission(id: number, data: NamedRecordUpdate) {
        return prisma.permission.update({ where: { id }, data });
    }

    deletePermission(id: number) {
        return prisma.permission.delete({ where: { id } });
    }

    listRolePermissions() {
        return prisma.rolePermission.findMany({
            include: {
                role: { select: { id: true, name: true } },
                permission: { select: { id: true, name: true } }
            },
            orderBy: [{ roleId: 'asc' }, { permissionId: 'asc' }]
        });
    }

    findRolePermission(roleId: number, permissionId: number) {
        return prisma.rolePermission.findUnique({
            where: { roleId_permissionId: { roleId, permissionId } },
            include: {
                role: { select: { id: true, name: true } },
                permission: { select: { id: true, name: true } }
            }
        });
    }

    createRolePermission(data: RolePermissionInput) {
        return prisma.rolePermission.create({ data });
    }

    updateRolePermission(
        roleId: number,
        permissionId: number,
        data: RolePermissionInput
    ) {
        return prisma.rolePermission.update({
            where: { roleId_permissionId: { roleId, permissionId } },
            data
        });
    }

    deleteRolePermission(roleId: number, permissionId: number) {
        return prisma.rolePermission.delete({
            where: { roleId_permissionId: { roleId, permissionId } }
        });
    }

    listTransactionTypes() {
        return prisma.transactionType.findMany({ orderBy: { id: 'asc' } });
    }

    findTransactionType(id: number) {
        return prisma.transactionType.findUnique({ where: { id } });
    }

    createTransactionType(data: NamedRecordInput) {
        return prisma.transactionType.create({ data });
    }

    updateTransactionType(id: number, data: NamedRecordUpdate) {
        return prisma.transactionType.update({ where: { id }, data });
    }

    deleteTransactionType(id: number) {
        return prisma.transactionType.delete({ where: { id } });
    }

    listReceipts() {
        return prisma.receipt.findMany({
            include: { transaction: { select: { id: true, userId: true, categoryId: true } } },
            orderBy: { id: 'asc' }
        });
    }

    findReceipt(id: number) {
        return prisma.receipt.findUnique({
            where: { id },
            include: { transaction: { select: { id: true, userId: true, categoryId: true } } }
        });
    }

    createReceipt(data: ReceiptInput) {
        return prisma.receipt.create({ data });
    }

    updateReceipt(id: number, data: ReceiptUpdate) {
        return prisma.receipt.update({ where: { id }, data });
    }

    deleteReceipt(id: number) {
        return prisma.receipt.delete({ where: { id } });
    }
}

export const developerRepository = new DeveloperRepository();
