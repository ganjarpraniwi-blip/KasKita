import type { Prisma } from '@prisma/client';

import { prisma } from '../../config/database.js';
import { HttpError } from '../../utils/http-error.js';
import type { CreateOwnerInput, UserRole } from './user.dto.js';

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

    async create(data: {
        name: string;
        email: string;
        password: string;
        role: UserRole;
    }) {
        return prisma.$transaction(async (transaction) => {
            let role = await transaction.role.findUnique({
                where: { name: data.role }
            });
            if (!role) {
                role = await transaction.role.create({
                    data: {
                        name: data.role,
                        description:
                            data.role === 'owner'
                                ? 'Administrator with full access'
                                : 'Cashier standard access'
                    }
                });
            }

            return transaction.user.create({
                data: {
                    name: data.name,
                    email: data.email,
                    password: data.password,
                    roleId: role.id
                },
                select: publicUserSelect
            });
        });
    }

    async createInitialOwner(data: CreateOwnerInput) {
        return prisma.$transaction(async (transaction) => {
            const existingOwnerCount = await transaction.user.count({
                where: { role: { name: 'owner' } }
            });
            if (existingOwnerCount > 0) {
                throw new HttpError(409, 'Akun owner sudah terdaftar. Silakan login.');
            }

            let ownerRole = await transaction.role.findUnique({
                where: { name: 'owner' }
            });
            if (!ownerRole) {
                ownerRole = await transaction.role.create({
                    data: {
                        name: 'owner',
                        description: 'Administrator with full access'
                    }
                });
            }

            return transaction.user.create({
                data: {
                    name: data.name,
                    email: data.email,
                    password: data.password,
                    roleId: ownerRole.id
                },
                select: publicUserSelect
            });
        }, { isolationLevel: 'Serializable' });
    }

    async update(id: number, data: Prisma.UserUpdateInput, nextRole?: UserRole) {
        return prisma.$transaction(async (transaction) => {
            const existing = await transaction.user.findUnique({
                where: { id },
                include: { role: true }
            });
            if (!existing) {
                throw new HttpError(404, 'Pengguna tidak ditemukan.');
            }

            if (existing.role.name === 'owner' && nextRole && nextRole !== 'owner') {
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