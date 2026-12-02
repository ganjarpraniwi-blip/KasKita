import type { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';

export interface ReceiptRecord {
    fileUrl: string;
}

export class ReceiptRepository {
    save(
        client: Prisma.TransactionClient,
        transactionId: number,
        receipt: ReceiptRecord
    ) {
        return client.receipt.upsert({
            where: { transactionId },
            create: {
                transactionId,
                fileUrl: receipt.fileUrl
            },
            update: {
                fileUrl: receipt.fileUrl
            }
        });
    }

    findByTransactionId(transactionId: number) {
        return prisma.receipt.findMany({
            where: { transactionId },
            orderBy: { createdAt: 'desc' }
        });
    }
}