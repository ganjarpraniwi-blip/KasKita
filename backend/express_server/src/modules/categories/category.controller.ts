import type { RequestHandler } from 'express';

import { categoryService } from './category.service.js';
import { parseCategoryInput } from './category.dto.js';
import { HttpError } from '../../utils/http-error.js';
import { parseId } from '../../utils/validation.js';
import { sendSuccess } from '../../utils/response.js';

export const getCategories: RequestHandler = async (_req, res) => {
    sendSuccess(res, 200, 'Berhasil mengambil data kategori.', await categoryService.getAll());
};

export const getTransactionTypes: RequestHandler = async (_req, res) => {
    sendSuccess(
        res,
        200,
        'Berhasil mengambil jenis transaksi.',
        await categoryService.getTypes()
    );
};

export const getCategory: RequestHandler = async (req, res) => {
    const category = await categoryService.getById(parseId(req.params.id));
    if (!category) {
        throw new HttpError(404, 'Kategori tidak ditemukan.');
    }

    sendSuccess(res, 200, 'Berhasil mengambil data kategori.', category);
};

export const createCategory: RequestHandler = async (req, res) => {
    const category = await categoryService.create(parseCategoryInput(req.body));
    sendSuccess(res, 201, 'Kategori berhasil ditambahkan.', category);
};

export const updateCategory: RequestHandler = async (req, res) => {
    const category = await categoryService.update(
        parseId(req.params.id),
        parseCategoryInput(req.body)
    );
    sendSuccess(res, 200, 'Kategori berhasil diperbarui.', category);
};

export const deleteCategory: RequestHandler = async (req, res) => {
    await categoryService.delete(parseId(req.params.id));
    sendSuccess(res, 200, 'Kategori berhasil dihapus.', null);
};
