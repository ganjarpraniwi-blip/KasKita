import type { UserRole } from '@prisma/client';

import { TransactionRepository } from './transaction.repository.js';
import type { TransactionInput } from './transaction.dto.js';
import { receiptStorage } from './receipt.storage.js';
import type { ReceiptRecord } from './receipt.repository.js';
import { HttpError } from '../../utils/http-error.js';

export interface TransactionActor {
    id: number;
    role: UserRole;
}

export class TransactionService {
    constructor(
        private readonly transactionRepository = new TransactionRepository(),
        private readonly storage = receiptStorage
    ) {}

    getAll(actor: TransactionActor) {
        return this.transactionRepository.findAll(actor);
    }

    getById(id: number, actor: TransactionActor) {
        return this.transactionRepository.findById(id, actor);
    }

    async create(actor: TransactionActor, input: TransactionInput, file?: Buffer) {
        const receipt = file ? await this.storage.upload(file) : undefined;
        try {
            return await this.transactionRepository.create(actor.id, input, receipt);
        } catch (error) {
            await this.cleanupFailedUpload(receipt);
            throw error;
        }
    }

    async update(
        id: number,
        actor: TransactionActor,
        input: TransactionInput,
        file?: Buffer
    ) {
        const existing = await this.transactionRepository.findById(id, actor);
        if (!existing) {
            throw new HttpError(404, 'Transaksi tidak ditemukan.');
        }

        const receipt = file ? await this.storage.upload(file) : undefined;
        try {
            return await this.transactionRepository.update(id, actor, input, receipt);
        } catch (error) {
            await this.cleanupFailedUpload(receipt);
            throw error;
        }
    }

    async delete(id: number, actor: TransactionActor) {
        const deleted = await this.transactionRepository.delete(id, actor);
        const publicIds = deleted.receipts
            .map((receipt) => receipt.publicId)
            .filter((publicId): publicId is string => Boolean(publicId));
        const legacyReceiptCount = deleted.receipts.length - publicIds.length;

        try {
            await this.storage.delete(publicIds);
            return { cleanupWarning: legacyReceiptCount > 0 };
        } catch (error) {
            console.error('Receipt cleanup failed after transaction deletion:', error);
            return { cleanupWarning: true };
        }
    }

    private async cleanupFailedUpload(receipt: ReceiptRecord | undefined): Promise<void> {
        if (!receipt?.publicId) return;

        try {
            await this.storage.delete([receipt.publicId]);
        } catch (cleanupError) {
            console.error('Failed to clean up receipt after database error:', cleanupError);
        }
    }
}

export const transactionService = new TransactionService();
