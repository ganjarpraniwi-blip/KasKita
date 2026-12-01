import { HttpError } from '../../utils/http-error.js';
import { requireObject } from '../../utils/validation.js';

export interface TransactionInput {
    categoryId: number;
    amount: string;
    description: string | null;
    transactionDate?: Date;
}

const parsePositiveId = (value: unknown, label: string): number => {
    const id = typeof value === 'string' ? Number(value) : value;
    if (typeof id !== 'number' || !Number.isSafeInteger(id) || id < 1) {
        throw new HttpError(400, `${label} harus berupa bilangan bulat positif.`);
    }

    return id;
};

const parseAmount = (value: unknown): string => {
    const amount = typeof value === 'number' ? String(value) : value;
    if (typeof amount !== 'string' || !/^\d{1,13}(?:\.\d{1,2})?$/.test(amount)) {
        throw new HttpError(400, 'Nominal harus positif dan maksimal memiliki dua angka desimal.');
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
        throw new HttpError(400, 'Nominal harus lebih besar dari nol.');
    }

    return amount;
};

const parseDescription = (value: unknown): string | null => {
    if (value === undefined || value === null || value === '') return null;
    if (typeof value !== 'string' || value.length > 5000) {
        throw new HttpError(400, 'Deskripsi maksimal 5000 karakter.');
    }

    return value.trim() || null;
};

const parseTransactionDate = (value: unknown): Date | undefined => {
    if (value === undefined || value === null || value === '') return undefined;
    if (typeof value !== 'string') {
        throw new HttpError(400, 'Tanggal transaksi harus berupa tanggal ISO.');
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        throw new HttpError(400, 'Tanggal transaksi tidak valid.');
    }

    return date;
};

export const parseTransactionInput = (body: unknown): TransactionInput => {
    const input = requireObject(body);
    return {
        categoryId: parsePositiveId(input.category_id, 'Kategori'),
        amount: parseAmount(input.amount),
        description: parseDescription(input.description),
        transactionDate: parseTransactionDate(input.transaction_date)
    };
};
