import type { RequestHandler } from 'express';

import { HttpError } from '../../utils/http-error.js';
import { sendSuccess } from '../../utils/response.js';
import {
    parseNamedRecord,
    parseNamedRecordUpdate,
    parsePathId,
    parseReceipt,
    parseReceiptUpdate,
    parseRolePermission
} from './developer.dto.js';
import { developerService } from './developer.service.js';

export const getRoles: RequestHandler = async (_req, res) => {
    sendSuccess(res, 200, 'Berhasil mengambil data role.', await developerService.listRoles());
};

export const getRole: RequestHandler = async (req, res) => {
    const role = await developerService.findRole(parsePathId(req.params.id));
    if (!role) throw new HttpError(404, 'Role tidak ditemukan.');
    sendSuccess(res, 200, 'Berhasil mengambil data role.', role);
};

export const createRole: RequestHandler = async (req, res) => {
    sendSuccess(
        res,
        201,
        'Role berhasil dibuat.',
        await developerService.createRole(parseNamedRecord(req.body))
    );
};

export const updateRole: RequestHandler = async (req, res) => {
    sendSuccess(
        res,
        200,
        'Role berhasil diperbarui.',
        await developerService.updateRole(parsePathId(req.params.id), parseNamedRecordUpdate(req.body))
    );
};

export const deleteRole: RequestHandler = async (req, res) => {
    await developerService.deleteRole(parsePathId(req.params.id));
    sendSuccess(res, 200, 'Role berhasil dihapus.', null);
};

export const getPermissions: RequestHandler = async (_req, res) => {
    sendSuccess(
        res,
        200,
        'Berhasil mengambil data permission.',
        await developerService.listPermissions()
    );
};

export const getPermission: RequestHandler = async (req, res) => {
    const permission = await developerService.findPermission(parsePathId(req.params.id));
    if (!permission) throw new HttpError(404, 'Permission tidak ditemukan.');
    sendSuccess(res, 200, 'Berhasil mengambil data permission.', permission);
};

export const createPermission: RequestHandler = async (req, res) => {
    sendSuccess(
        res,
        201,
        'Permission berhasil dibuat.',
        await developerService.createPermission(parseNamedRecord(req.body))
    );
};

export const updatePermission: RequestHandler = async (req, res) => {
    sendSuccess(
        res,
        200,
        'Permission berhasil diperbarui.',
        await developerService.updatePermission(
            parsePathId(req.params.id),
            parseNamedRecordUpdate(req.body)
        )
    );
};

export const deletePermission: RequestHandler = async (req, res) => {
    await developerService.deletePermission(parsePathId(req.params.id));
    sendSuccess(res, 200, 'Permission berhasil dihapus.', null);
};

export const getRolePermissions: RequestHandler = async (_req, res) => {
    sendSuccess(
        res,
        200,
        'Berhasil mengambil relasi role dan permission.',
        await developerService.listRolePermissions()
    );
};

export const getRolePermission: RequestHandler = async (req, res) => {
    const relation = await developerService.findRolePermission(
        parsePathId(req.params.roleId),
        parsePathId(req.params.permissionId)
    );
    if (!relation) throw new HttpError(404, 'Relasi role dan permission tidak ditemukan.');
    sendSuccess(res, 200, 'Berhasil mengambil relasi role dan permission.', relation);
};

export const createRolePermission: RequestHandler = async (req, res) => {
    sendSuccess(
        res,
        201,
        'Relasi role dan permission berhasil dibuat.',
        await developerService.createRolePermission(parseRolePermission(req.body))
    );
};

export const updateRolePermission: RequestHandler = async (req, res) => {
    sendSuccess(
        res,
        200,
        'Relasi role dan permission berhasil diperbarui.',
        await developerService.updateRolePermission(
            parsePathId(req.params.roleId),
            parsePathId(req.params.permissionId),
            parseRolePermission(req.body)
        )
    );
};

export const deleteRolePermission: RequestHandler = async (req, res) => {
    await developerService.deleteRolePermission(
        parsePathId(req.params.roleId),
        parsePathId(req.params.permissionId)
    );
    sendSuccess(res, 200, 'Relasi role dan permission berhasil dihapus.', null);
};

export const getTransactionTypes: RequestHandler = async (_req, res) => {
    sendSuccess(
        res,
        200,
        'Berhasil mengambil jenis transaksi.',
        await developerService.listTransactionTypes()
    );
};

export const getTransactionType: RequestHandler = async (req, res) => {
    const type = await developerService.findTransactionType(parsePathId(req.params.id));
    if (!type) throw new HttpError(404, 'Jenis transaksi tidak ditemukan.');
    sendSuccess(res, 200, 'Berhasil mengambil jenis transaksi.', type);
};

export const createTransactionType: RequestHandler = async (req, res) => {
    sendSuccess(
        res,
        201,
        'Jenis transaksi berhasil dibuat.',
        await developerService.createTransactionType(parseNamedRecord(req.body))
    );
};

export const updateTransactionType: RequestHandler = async (req, res) => {
    sendSuccess(
        res,
        200,
        'Jenis transaksi berhasil diperbarui.',
        await developerService.updateTransactionType(
            parsePathId(req.params.id),
            parseNamedRecordUpdate(req.body)
        )
    );
};

export const deleteTransactionType: RequestHandler = async (req, res) => {
    await developerService.deleteTransactionType(parsePathId(req.params.id));
    sendSuccess(res, 200, 'Jenis transaksi berhasil dihapus.', null);
};

export const getReceipts: RequestHandler = async (_req, res) => {
    sendSuccess(res, 200, 'Berhasil mengambil data receipt.', await developerService.listReceipts());
};

export const getReceipt: RequestHandler = async (req, res) => {
    const receipt = await developerService.findReceipt(parsePathId(req.params.id));
    if (!receipt) throw new HttpError(404, 'Receipt tidak ditemukan.');
    sendSuccess(res, 200, 'Berhasil mengambil data receipt.', receipt);
};

export const createReceipt: RequestHandler = async (req, res) => {
    sendSuccess(
        res,
        201,
        'Receipt berhasil dibuat.',
        await developerService.createReceipt(parseReceipt(req.body))
    );
};

export const updateReceipt: RequestHandler = async (req, res) => {
    const result = await developerService.updateReceipt(
        parsePathId(req.params.id),
        parseReceiptUpdate(req.body)
    );
    sendSuccess(
        res,
        200,
        'Receipt berhasil diperbarui.',
        { receipt: result.receipt, cleanup_warning: result.cleanupWarning }
    );
};

export const deleteReceipt: RequestHandler = async (req, res) => {
    const result = await developerService.deleteReceipt(parsePathId(req.params.id));
    sendSuccess(res, 200, 'Receipt berhasil dihapus.', { cleanup_warning: result.cleanupWarning });
};
