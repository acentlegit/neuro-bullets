import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { User } from './user.schema'
import { Role } from '../../common/roles'

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private model: Model<User>) {}

  async findByEmail(email: string) {
    return this.model.findOne({ email: email.toLowerCase() }).exec()
  }

  async create(email: string, passwordHash: string, role: Role) {
    return this.model.create({ email: email.toLowerCase(), passwordHash, role })
  }

  async getById(id: string) {
    return this.model.findById(id).exec()
  }

  async getAll() {
    return this.model.find().select('-passwordHash').sort({ createdAt: -1 }).exec()
  }

  async updateRole(id: string, role: string) {
    return this.model.findByIdAndUpdate(id, { role }, { new: true }).select('-passwordHash').exec()
  }

  async delete(id: string) {
    await this.model.findByIdAndDelete(id).exec()
    return { ok: true, message: 'User deleted' }
  }
}
