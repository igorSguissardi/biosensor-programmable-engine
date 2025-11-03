import {
  Controller,
  Get,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { AdminUpdateUserDto } from './dto/admin-update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { CurrentUserPayload } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // PATCH /users/me
  @Patch('me')
  async updateProfile(@CurrentUser() user: CurrentUserPayload, @Body() body: UpdateProfileDto) {
    return this.usersService.updateProfile(user.id, body);
  }

  // PATCH /users/me/password
  @Patch('me/password')
  async changePassword(@CurrentUser() user: CurrentUserPayload, @Body() body: ChangePasswordDto) {
    return this.usersService.changePassword(user.id, body.currentPassword, body.newPassword);
  }

  // Admin: GET /users?role=THERAPIST
  @Get()
  @Roles('ADMIN')
  async findByRole(@Query('role') role?: string) {
    return this.usersService.findByRole(role as any);
  }

  // Admin: PATCH /users/:id  (change role / isActive)
  @Patch(':id')
  @Roles('ADMIN')
  async adminUpdate(@Param('id') id: string, @Body() body: AdminUpdateUserDto) {
    return this.usersService.adminUpdate(id, body);
  }
}
