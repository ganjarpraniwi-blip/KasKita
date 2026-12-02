import type { Prisma } from '@prisma/client';

import { prisma } from '../../config/database.js';
import { HttpError } from '../../utils/http-error.js';

const publicUserSelect = {
    id: true,
    name: true,
    email: true,
    role: {
        select: {
            id: true,
            name: true,
            description: true
        }
    },
    createdAt: true
} satisfies Prisma.UserSelect;

export class UserRepository {
    findAll() {
        return prisma.user.findMany({
            select: publicUserSelect,
            orderBy: { id: 'asc' }
        });
    }

    findById(id: number) {
        return prisma.user.findUnique({
            where: { id },
            select: publicUserSelect
        });
    }

    create(data: {
        name: string;
        email: string;
        password: string;
        roleId: number;
    }) {
        return prisma.user.create({
            data,
            select: publicUserSelect
        });
    }

    async update(id: number, data: Prisma.UserUpdateInput) {
        return prisma.$transaction(async (transaction) => {
            const existing = await transaction.user.findUnique({
                where: { id },
                include: { role: true }
            });
            if (!existing) {
                throw new HttpError(404, 'Pengguna tidak ditemukan.');
            }

            if (
                existing.role.name === 'owner' &&
                data.roleId !== undefined &&
                data.roleId !== existing.roleId
            ) {
                const ownerCount = await transaction.user.count({
                    where: { role: { name: 'owner' } }
                });
                if (ownerCount <= 1) {
                    throw new HttpError(409, 'Setidaknya harus ada satu akun owner.');
                }
            }

            return transaction.user.update({
                where: { id },
                data,
                select: publicUserSelect
            });
        }, { isolationLevel: 'Serializable' });
    }

    async delete(id: number, actorId: number) {
        if (id === actorId) {
            throw new HttpError(409, 'Akun yang sedang digunakan tidak dapat dihapus.');
        }

        return prisma.$transaction(async (transaction) => {
            const existing = await transaction.user.findUnique({
                where: { id },
                include: { role: true }
            });
            if (!existing) {
                throw new HttpError(404, 'Pengguna tidak ditemukan.');
            }

            if (existing.role.name === 'owner') {
                const ownerCount = await transaction.user.count({
                    where: { role: { name: 'owner' } }
                });
                if (ownerCount <= 1) {
                    throw new HttpError(409, 'Setidaknya harus ada satu akun owner.');
                }
            }

            return transaction.user.delete({
                where: { id },
                select: publicUserSelect
            });
        }, { isolationLevel: 'Serializable' });
    }

    countOwners() {
        return prisma.user.count({
            where: { role: { name: 'owner' } }
        });
    }
}