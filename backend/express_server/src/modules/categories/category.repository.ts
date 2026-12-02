import type { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';

const categorySelect = {
    id: true,
    name: true,
    typeId: true,
    createdAt: true,
    transactionType: {
        select: {
            id: true,
            name: true
        }
    }
} satisfies Prisma.CategorySelect;

export class CategoryRepository {
    findTypes() {
        return prisma.transactionType.findMany({
            select: { id: true, name: true, description: true },
            orderBy: { id: 'asc' }
        });
    }

    findAll() {
        return prisma.category.findMany({
            select: categorySelect,
            orderBy: { id: 'asc' }
        });
    }

    create(data: { name: string; typeId: number }) {
        return prisma.category.create({
            data,
            select: categorySelect
        });
    }

    update(id: number, data: { name: string; typeId: number }) {
        return prisma.category.update({
            where: { id },
            data,
            select: categorySelect
        });
    }

    delete(id: number) {
        return prisma.category.delete({
            where: { id },
            select: categorySelect
        });
    }
}