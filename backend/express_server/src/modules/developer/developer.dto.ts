import { HttpError } from '../../utils/http-error.js';
import { parseId, parseName, requireObject } from '../../utils/validation.js';

export interface NamedRecordInput {
    name: string;
    description: string | null;
}

export interface NamedRecordUpdate {
    name?: string;
    description?: string | null;
}

export interface RolePermissionInput {
    roleId: number;
    permissionId: number;
}

export interface ReceiptInput {
    transactionId: number;
    fileUrl: string;
}

export interface ReceiptUpdate {
    transactionId?: number;
    fileUrl?: string;
}

const parseDescription = (value: unknown): string | null => {
    if (value === undefined || value === null || value === '') return null;
    if (typeof value !== 'string' || value.length > 10_000) {
        throw new HttpError(400, 'Description must be at most 10,000 characters.');
    }

    return value.trim() || null;
};

const parseFileUrl = (value: unknown): string => {
    if (typeof value !== 'string' || value.length > 255) {
        throw new HttpError(400, 'Receipt URL is required and must be at most 255 characters.');
    }

    let url: URL;
    try {
        url = new URL(value);
    } catch {
        throw new HttpError(400, 'Invalid receipt URL.');
    }
    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
        throw new HttpError(400, 'Invalid receipt URL.');
    }

    return value.trim();
};

export const parseNamedRecord = (body: unknown): NamedRecordInput => {
    const input = requireObject(body);
    return {
        name: parseName(input.name),
        description: parseDescription(input.description)
    };
};

export const parseNamedRecordUpdate = (body: unknown): NamedRecordUpdate => {
    const input = requireObject(body);
    const update: NamedRecordUpdate = {};
    if ('name' in input) update.name = parseName(input.name);
    if ('description' in input) update.description = parseDescription(input.description);
    if (Object.keys(update).length === 0) {
        throw new HttpError(400, 'At least one field must be updated.');
    }

    return update;
};

export const parseRolePermission = (body: unknown): RolePermissionInput => {
    const input = requireObject(body);
    return {
        roleId: parseId(input.roleId),
        permissionId: parseId(input.permissionId)
    };
};

export const parseReceipt = (body: unknown): ReceiptInput => {
    const input = requireObject(body);
    return {
        transactionId: parseId(input.transactionId),
        fileUrl: parseFileUrl(input.fileUrl)
    };
};

export const parseReceiptUpdate = (body: unknown): ReceiptUpdate => {
    const input = requireObject(body);
    const update: ReceiptUpdate = {};
    if ('transactionId' in input) update.transactionId = parseId(input.transactionId);
    if ('fileUrl' in input) update.fileUrl = parseFileUrl(input.fileUrl);
    if (Object.keys(update).length === 0) {
        throw new HttpError(400, 'At least one field must be updated.');
    }

    return update;
};

export const parsePathId = (value: unknown): number => parseId(value);
