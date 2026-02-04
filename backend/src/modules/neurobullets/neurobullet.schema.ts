import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

export type NeuroBulletDocument = HydratedDocument<NeuroBullet>

@Schema({ timestamps: true })
export class NeuroBullet {
  @Prop({ type: Types.ObjectId, required: true })
  sessionId!: Types.ObjectId

  @Prop({ required: true })
  title!: string

  @Prop()
  contextSummary?: string

  @Prop()
  decision?: string

  @Prop({ type: [String], default: [] })
  tags!: string[]
}

export const NeuroBulletSchema = SchemaFactory.createForClass(NeuroBullet)
