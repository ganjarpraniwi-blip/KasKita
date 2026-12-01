import { HttpError } from '../../utils/http-error.js';
import { parseName, requireObject } from '../../utils/validation.js';

export type CategoryType = 'income' | 'expense';

export interface CategoryInput {
    name: string;
    type: CategoryType;
}

export const parseCategoryInput = (body: unknown): CategoryInput => {
    const input = requireObject(body);
    if (input.type !== 'income' && input.type !== 'expense') {
        throw new HttpError(400, 'Tipe kategori harus income atau expense.');
    }

    return {
        name: parseName(input.name, 'Nama kategori'),
        type: input.type
    };
};
