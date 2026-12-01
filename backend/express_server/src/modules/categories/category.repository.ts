import type { CategoryType } from '@prisma/client';

import { prisma } from '../../config/database.js';

export class CategoryRepository {
    findAll() {
        return prisma.category.findMany({
            orderBy: { id: 'asc' }
        });
    }

    create(data: { name: string; type: CategoryType }) {
        return prisma.category.create({ data });
    }

    update(id: number, data: { name: string; type: CategoryType }) {
        return prisma.category.update({
            where: { id },
            data
        });
    }

    delete(id: number) {
        return prisma.category.delete({ where: { id } });
    }
}
