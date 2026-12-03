import { HttpError } from '../../utils/http-error.js';
import { receiptStorage } from '../receipts/receipt.storage.js';
import { developerRepository, DeveloperRepository } from './developer.repository.js';
import type {
    NamedRecordInput,
    NamedRecordUpdate,
    ReceiptInput,
    ReceiptUpdate,
    RolePermissionInput
} from './developer.dto.js';

export class DeveloperService {
    constructor(private readonly repository: DeveloperRepository = developerRepository) {}

    listRoles() {
        return this.repository.listRoles();
    }

    findRole(id: number) {
        return this.repository.findRole(id);
    }

    createRole(data: NamedRecordInput) {
        return this.repository.createRole(data);
    }

    updateRole(id: number, data: NamedRecordUpdate) {
        return this.repository.updateRole(id, data);
    }

    deleteRole(id: number) {
        return this.repository.deleteRole(id);
    }

    listPermissions() {
        return this.repository.listPermissions();
    }

    findPermission(id: number) {
        return this.repository.findPermission(id);
    }

    createPermission(data: NamedRecordInput) {
        return this.repository.createPermission(data);
    }

    updatePermission(id: number, data: NamedRecordUpdate) {
        return this.repository.updatePermission(id, data);
    }

    deletePermission(id: number) {
        return this.repository.deletePermission(id);
    }

    listRolePermissions() {
        return this.repository.listRolePermissions();
    }

    findRolePermission(roleId: number, permissionId: number) {
        return this.repository.findRolePermission(roleId, permissionId);
    }

    createRolePermission(data: RolePermissionInput) {
        return this.repository.createRolePermission(data);
    }

    updateRolePermission(roleId: number, permissionId: number, data: RolePermissionInput) {
        return this.repository.updateRolePermission(roleId, permissionId, data);
    }

    deleteRolePermission(roleId: number, permissionId: number) {
        return this.repository.deleteRolePermission(roleId, permissionId);
    }

    listTransactionTypes() {
        return this.repository.listTransactionTypes();
    }

    findTransactionType(id: number) {
        return this.repository.findTransactionType(id);
    }

    createTransactionType(data: NamedRecordInput) {
        return this.repository.createTransactionType(data);
    }

    updateTransactionType(id: number, data: NamedRecordUpdate) {
        return this.repository.updateTransactionType(id, data);
    }

    deleteTransactionType(id: number) {
        return this.repository.deleteTransactionType(id);
    }

    listReceipts() {
        return this.repository.listReceipts();
    }

    findReceipt(id: number) {
        return this.repository.findReceipt(id);
    }

    createReceipt(data: ReceiptInput) {
        return this.repository.createReceipt(data);
    }

    async updateReceipt(id: number, data: ReceiptUpdate) {
        const existing = await this.repository.findReceipt(id);
        if (!existing) throw new HttpError(404, 'Receipt tidak ditemukan.');
        const receipt = await this.repository.updateReceipt(id, data);
        const cleanupWarning =
            data.fileUrl && data.fileUrl !== existing.fileUrl
                ? await receiptStorage.deleteFileUrls([existing.fileUrl])
                : false;
        return { receipt, cleanupWarning };
    }

    async deleteReceipt(id: number) {
        const receipt = await this.repository.deleteReceipt(id);
        const cleanupWarning = await receiptStorage.deleteFileUrls([receipt.fileUrl]);
        return { cleanupWarning };
    }
}

export const developerService = new DeveloperService();
