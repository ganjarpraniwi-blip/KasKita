import type { Prisma } from '@prisma/client';

import { prisma } from '../../config/database.js';

export interface ReceiptRecord {
    fileUrl: string;
    publicId: string | null;
}

export class ReceiptRepository {
    create(
        client: Prisma.TransactionClient,
        transactionId: number,
        receipt: ReceiptRecord
    ) {
        return client.receipt.create({
            data: {
                transactionId,
                fileUrl: receipt.fileUrl,
                publicId: receipt.publicId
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
