import { Body, Controller, Post, Get, Delete, Put, Param, UseGuards, Req } from '@nestjs/common'
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger'
import { AuthService } from './auth.service'
import { LoginDto, RegisterDto } from './dto'
import { JwtAuthGuard } from './jwt.guard'
import { UsersService } from '../users/users.service'

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private auth: AuthService,
    private users: UsersService
  ) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto.email, dto.password, dto.role)
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto.email, dto.password)
  }

  @Get('users')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  async getAllUsers(@Req() req: any) {
    const user = await this.users.getById(req.user.sub)
    if (!user || user.role !== 'ADMIN') {
      throw new Error('Admin access required')
    }
    return this.users.getAll()
  }

  @Put('users/:id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  async updateUser(@Req() req: any, @Param('id') id: string, @Body() body: { role?: string }) {
    const user = await this.users.getById(req.user.sub)
    if (!user || user.role !== 'ADMIN') {
      throw new Error('Admin access required')
    }
    if (!body.role) {
      throw new Error('Role is required')
    }
    return this.users.updateRole(id, body.role)
  }

  @Delete('users/:id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  async deleteUser(@Req() req: any, @Param('id') id: string) {
    const user = await this.users.getById(req.user.sub)
    if (!user || user.role !== 'ADMIN') {
      throw new Error('Admin access required')
    }
    return this.users.delete(id)
  }
}
