import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common'
import { UsersService } from '../users/users.service'
import * as bcrypt from 'bcrypt'
import { JwtService } from '@nestjs/jwt'
import { Role } from '../../common/roles'

@Injectable()
export class AuthService {
  constructor(private users: UsersService, private jwt: JwtService) {}

  async register(email: string, password: string, role: Role) {
    const existing = await this.users.findByEmail(email)
    if (existing) throw new BadRequestException('Email already registered')
    const passwordHash = await bcrypt.hash(password, 10)
    const user = await this.users.create(email, passwordHash, role)
    return this.sign(user._id.toString(), user.email, user.role)
  }

  async login(email: string, password: string) {
    const user = await this.users.findByEmail(email)
    if (!user) throw new UnauthorizedException('Invalid credentials')
    const ok = await bcrypt.compare(password, user.passwordHash)
    if (!ok) throw new UnauthorizedException('Invalid credentials')
    return this.sign(user._id.toString(), user.email, user.role)
  }

  private sign(sub: string, email: string, role: Role) {
    const payload = { sub, email, role }
    return { access_token: this.jwt.sign(payload) }
  }
}
