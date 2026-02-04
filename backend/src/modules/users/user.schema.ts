import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument } from 'mongoose'
import { Role } from '../../common/roles'

export type UserDocument = HydratedDocument<User>

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email!: string

  @Prop({ required: true })
  passwordHash!: string

  @Prop({ required: true, enum: ['ADMIN','MENTOR','PROTEGE'], default: 'PROTEGE' })
  role!: Role
}

export const UserSchema = SchemaFactory.createForClass(User)
