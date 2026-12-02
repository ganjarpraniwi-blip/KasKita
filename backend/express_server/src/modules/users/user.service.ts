import bcrypt from 'bcryptjs';
import type { Prisma } from '@prisma/client';

import type { CreateOwnerInput, CreateUserInput, UpdateUserInput } from './user.dto.js';
import { UserRepository } from './user.repository.js';

export class UserService {
    constructor(private readonly userRepository = new UserRepository()) {}

    getAll() {
        return this.userRepository.findAll();
    }

    async create(input: CreateUserInput) {
        const password = await bcrypt.hash(input.password, 12);
        return this.userRepository.create({
            name: input.name,
            email: input.email,
            password,
            role: input.role
        });
    }

    async createInitialOwner(input: CreateOwnerInput) {
        const password = await bcrypt.hash(input.password, 12);
        return this.userRepository.createInitialOwner({
            name: input.name,
            email: input.email,
            password
        });
    }

    async update(id: number, input: UpdateUserInput) {
        const data: Prisma.UserUpdateInput = {
            ...(input.name !== undefined ? { name: input.name } : {}),
            ...(input.email !== undefined ? { email: input.email } : {}),
            ...(input.role !== undefined ? { role: { connect: { name: input.role } } } : {})
        };

        if (input.password !== undefined) {
            data.password = await bcrypt.hash(input.password, 12);
        }

        return this.userRepository.update(id, data, input.role);
    }

    delete(id: number, actorId: number) {
        return this.userRepository.delete(id, actorId);
    }
}

export const userService = new UserService();
