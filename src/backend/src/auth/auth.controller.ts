import { Controller, Post, Body, Get, Req, UnauthorizedException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';

@ApiTags('Autenticação')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({
    summary: 'Registrar novo usuário',
    description: 'Cria uma nova conta de usuário no sistema com email e senha'
  })
  @ApiResponse({
    status: 201,
    description: 'Usuário registrado com sucesso. Retorna access token e refresh token.'
  })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos ou email já cadastrado'
  })
  async register(@Body() body: RegisterDto) {
    return this.authService.register(body.name, body.email, body.password);
  }

  @Post('login')
  @ApiOperation({
    summary: 'Realizar login',
    description: 'Autentica um usuário existente e retorna tokens de acesso'
  })
  @ApiResponse({
    status: 200,
    description: 'Login realizado com sucesso. Retorna access token e refresh token.'
  })
  @ApiResponse({
    status: 401,
    description: 'Email ou senha incorretos'
  })
  async login(@Body() body: LoginDto) {
    return this.authService.login(body.email, body.password);
  }

  @Post('refresh')
  @ApiOperation({
    summary: 'Renovar access token',
    description: 'Utiliza o refresh token para obter um novo access token'
  })
  @ApiResponse({
    status: 200,
    description: 'Access token renovado com sucesso'
  })
  @ApiResponse({
    status: 401,
    description: 'Refresh token inválido ou expirado'
  })
  async refresh(@Body() body: RefreshTokenDto) {
    return this.authService.refresh(body.refreshToken);
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Obter dados do usuário autenticado',
    description: 'Retorna as informações do usuário logado baseado no token de acesso'
  })
  @ApiResponse({
    status: 200,
    description: 'Dados do usuário retornados com sucesso'
  })
  @ApiResponse({
    status: 401,
    description: 'Token inválido ou ausente'
  })
  async me(@Req() req: any) {
    const auth = req.headers?.authorization;
    if (!auth) throw new UnauthorizedException('Missing Authorization header');
    const parts = auth.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') throw new UnauthorizedException('Invalid Authorization header');
    const token = parts[1];
    return this.authService.getMeByAccessToken(token);
  }
}
