import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

export type SessionDocument = HydratedDocument<Session>

@Schema({ timestamps: true })
export class Session {
  _id!: Types.ObjectId

  @Prop({ required: true })
  title!: string

  @Prop()
  notes?: string

  @Prop({ type: Types.ObjectId, required: true })
  createdBy!: Types.ObjectId

  @Prop({ type: Object })
  gestures?: any

  @Prop()
  audioPath?: string

  @Prop()
  imagePath?: string

  @Prop()
  videoPath?: string

  @Prop()
  transcript?: string

  @Prop({ type: [String], default: [] })
  tags?: string[]

  createdAt!: Date
  updatedAt!: Date
}

export const SessionSchema = SchemaFactory.createForClass(Session)
