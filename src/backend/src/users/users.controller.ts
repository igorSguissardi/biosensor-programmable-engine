import {
  Controller,
  Get,
  Patch,
  Body,
  Param,
  Query,
  Req,
  ForbiddenException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { AdminUpdateUserDto } from './dto/admin-update-user.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // GET /users/me
  @Get('me')
  async getMe(@Req() req: any) {
    const userId = req.user?.id;
    if (!userId) throw new ForbiddenException('Unauthenticated');
    return this.usersService.getMe(userId);
  }

  // PATCH /users/me
  @Patch('me')
  async updateProfile(@Req() req: any, @Body() body: UpdateProfileDto) {
    const userId = req.user?.id;
    if (!userId) throw new ForbiddenException('Unauthenticated');
    return this.usersService.updateProfile(userId, body);
  }

  // PATCH /users/me/password
  @Patch('me/password')
  async changePassword(@Req() req: any, @Body() body: ChangePasswordDto) {
    const userId = req.user?.id;
    if (!userId) throw new ForbiddenException('Unauthenticated');
    return this.usersService.changePassword(userId, body.currentPassword, body.newPassword);
  }

  // Admin: GET /users?role=THERAPIST
  @Get()
  async findByRole(@Req() req: any, @Query('role') role?: string) {
    // simple admin check (expecting req.user.role === 'ADMIN')
    if (role) {
      if (req.user?.role !== 'ADMIN') throw new ForbiddenException('Admin only');
    }
    return this.usersService.findByRole(role as any);
  }

  // Admin: PATCH /users/:id  (change role / isActive)
  @Patch(':id')
  async adminUpdate(@Req() req: any, @Param('id') id: string, @Body() body: AdminUpdateUserDto) {
    if (req.user?.role !== 'ADMIN') throw new ForbiddenException('Admin only');
    return this.usersService.adminUpdate(id, body);
  }
}
