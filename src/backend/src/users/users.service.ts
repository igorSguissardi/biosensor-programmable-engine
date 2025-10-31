import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PostgresPrismaService } from '../prisma/postgres-prisma.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
	constructor(private readonly prisma: PostgresPrismaService) {}

	async getMe(userId: string) {
		const user = await this.prisma.user.findUnique({ where: { id: userId } });
		if (!user) throw new NotFoundException('User not found');
		// remove sensitive data
		// eslint-disable-next-line @typescript-eslint/no-unused-vars
		const { passwordHash, ...rest } = user as any;
		return rest;
	}

	async updateProfile(userId: string, dto: { phone?: string; specialty?: string; registryNumber?: string; avatarUrl?: string }) {
		const user = await this.prisma.user.findUnique({ where: { id: userId } });
		if (!user) throw new NotFoundException('User not found');
		const updated = await this.prisma.user.update({
			where: { id: userId },
			data: {
				phone: dto.phone ?? user.phone,
				specialty: dto.specialty ?? user.specialty,
				registryNumber: dto.registryNumber ?? user.registryNumber,
				avatarUrl: dto.avatarUrl ?? user.avatarUrl,
			},
		});
		const { passwordHash, ...rest } = updated as any;
		return rest;
	}

	async changePassword(userId: string, currentPassword: string, newPassword: string) {
		const user = await this.prisma.user.findUnique({ where: { id: userId } });
		if (!user) throw new NotFoundException('User not found');
		const match = await bcrypt.compare(currentPassword, user.passwordHash);
		if (!match) throw new BadRequestException('Current password is incorrect');
		const hashed = await bcrypt.hash(newPassword, 10);
		await this.prisma.user.update({ where: { id: userId }, data: { passwordHash: hashed } });
		return { ok: true };
	}

		async findByRole(role?: 'ADMIN' | 'THERAPIST' | string) {
			const where: any = {};
			if (role) where.role = role;
			const users = await this.prisma.user.findMany({ where });
		return users.map((u: any) => {
			// strip passwordHash
			// eslint-disable-next-line @typescript-eslint/no-unused-vars
			const { passwordHash, ...rest } = u;
			return rest;
		});
	}

	async adminUpdate(id: string, dto: { role?: 'ADMIN' | 'THERAPIST'; isActive?: boolean }) {
		const user = await this.prisma.user.findUnique({ where: { id } });
		if (!user) throw new NotFoundException('User not found');
		const data: any = {};
		if (dto.role) data.role = dto.role;
		if (typeof dto.isActive === 'boolean') data.isActive = dto.isActive;
		const updated = await this.prisma.user.update({ where: { id }, data });
		const { passwordHash, ...rest } = updated as any;
		return rest;
	}
}
