import {
  Controller,
  Get,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery, ApiParam } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { AdminUpdateUserDto } from './dto/admin-update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { CurrentUserPayload } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Usuários')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Patch('me')
  @ApiOperation({
    summary: 'Atualizar perfil do usuário',
    description: 'Permite ao usuário autenticado atualizar seus dados de perfil'
  })
  @ApiResponse({
    status: 200,
    description: 'Perfil atualizado com sucesso'
  })
  @ApiResponse({
    status: 401,
    description: 'Usuário não autenticado'
  })
  async updateProfile(@CurrentUser() user: CurrentUserPayload, @Body() body: UpdateProfileDto) {
    return this.usersService.updateProfile(user.id, body);
  }

  @Patch('me/password')
  @ApiOperation({
    summary: 'Alterar senha do usuário',
    description: 'Permite ao usuário autenticado alterar sua senha fornecendo a senha atual e a nova senha'
  })
  @ApiResponse({
    status: 200,
    description: 'Senha alterada com sucesso'
  })
  @ApiResponse({
    status: 400,
    description: 'Senha atual incorreta'
  })
  @ApiResponse({
    status: 401,
    description: 'Usuário não autenticado'
  })
  async changePassword(@CurrentUser() user: CurrentUserPayload, @Body() body: ChangePasswordDto) {
    return this.usersService.changePassword(user.id, body.currentPassword, body.newPassword);
  }

  @Get()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Listar usuários (Admin)',
    description: 'Lista todos os usuários do sistema, com filtro opcional por role. Apenas administradores podem acessar'
  })
  @ApiQuery({
    name: 'role',
    required: false,
    enum: ['ADMIN', 'THERAPIST'],
    description: 'Filtrar usuários por role'
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de usuários retornada com sucesso'
  })
  @ApiResponse({
    status: 401,
    description: 'Usuário não autenticado'
  })
  @ApiResponse({
    status: 403,
    description: 'Usuário não tem permissão de administrador'
  })
  async findByRole(@Query('role') role?: string) {
    return this.usersService.findByRole(role as any);
  }

  @Patch(':id')
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Atualizar usuário (Admin)',
    description: 'Permite ao administrador alterar role e status de ativação de qualquer usuário'
  })
  @ApiParam({
    name: 'id',
    description: 'ID do usuário a ser atualizado'
  })
  @ApiResponse({
    status: 200,
    description: 'Usuário atualizado com sucesso'
  })
  @ApiResponse({
    status: 401,
    description: 'Usuário não autenticado'
  })
  @ApiResponse({
    status: 403,
    description: 'Usuário não tem permissão de administrador'
  })
  @ApiResponse({
    status: 404,
    description: 'Usuário não encontrado'
  })
  async adminUpdate(@Param('id') id: string, @Body() body: AdminUpdateUserDto) {
    return this.usersService.adminUpdate(id, body);
  }
}
