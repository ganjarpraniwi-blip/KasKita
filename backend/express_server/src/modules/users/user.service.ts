import bcrypt from 'bcryptjs';
import type { Prisma } from '@prisma/client';

import type { CreateUserInput, UpdateUserInput } from './user.dto.js';
import { UserRepository } from './user.repository.js';

export class UserService {
    constructor(private readonly userRepository = new UserRepository()) {}

    getAll() {
        return this.userRepository.findAll();
    }

    create(input: CreateUserInput) {
        return bcrypt.hash(input.password, 12).then((password) =>
            this.userRepository.create({
                name: input.name,
                email: input.email,
                password,
                role: input.role
            })
        );
    }

    async update(id: number, input: UpdateUserInput) {
        const data: Prisma.UserUpdateInput = {
            ...(input.name !== undefined ? { name: input.name } : {}),
            ...(input.email !== undefined ? { email: input.email } : {}),
            ...(input.role !== undefined ? { role: input.role } : {})
        };

        if (input.password !== undefined) {
            data.password = await bcrypt.hash(input.password, 12);
        }

        return this.userRepository.update(id, data);
    }

    delete(id: number, actorId: number) {
        return this.userRepository.delete(id, actorId);
    }
}

export const userService = new UserService();
