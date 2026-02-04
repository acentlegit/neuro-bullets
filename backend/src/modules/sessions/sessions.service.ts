import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model, Types } from 'mongoose'
import { Session } from './session.schema'
import { NeurobulletsService } from '../neurobullets/neurobullets.service'
import { OllamaService } from '../neurobullets/ollama.service'

@Injectable()
export class SessionsService {
  constructor(
    @InjectModel(Session.name) private model: Model<Session>,
    private neuro: NeurobulletsService,
    private ollama: OllamaService,
  ) {}

  async create(payload: {
    title: string
    notes?: string
    createdBy: string
    gestures?: any
    audioPath?: string
    imagePath?: string
    videoPath?: string
  }) {
    return this.model.create({
      ...payload,
      createdBy: new Types.ObjectId(payload.createdBy),
    })
  }

  async getAllForUser(userId: string, options: { limit: number; skip: number }) {
    return this.model
      .find({ createdBy: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .limit(options.limit)
      .skip(options.skip)
      .exec()
  }

  async getById(id: string) {
    const s = await this.model.findById(id).exec()
    if (!s) throw new NotFoundException('Session not found')
    return s
  }

  async getByIdForUser(id: string, userId: string) {
    const session = await this.getById(id)
    if (session.createdBy.toString() !== userId) {
      throw new ForbiddenException('Access denied')
    }
    return session
  }

  async update(id: string, userId: string, updates: { title?: string; notes?: string; tags?: string[] }) {
    const session = await this.getByIdForUser(id, userId)
    if (updates.title) session.title = updates.title
    if (updates.notes) session.notes = updates.notes
    if (updates.tags) session.tags = updates.tags
    await session.save()
    return session
  }

  async delete(id: string, userId: string) {
    const session = await this.getByIdForUser(id, userId)
    await this.model.deleteOne({ _id: id })
    // Also delete associated neurobullets
    await this.neuro.deleteBySession(id)
    return { ok: true, message: 'Session deleted' }
  }

  async getStats(id: string, userId: string) {
    const session = await this.getByIdForUser(id, userId)
    const bulletCount = await this.neuro.countBySession(id)
    return {
      sessionId: id,
      title: session.title,
      createdAt: session.createdAt,
      bulletCount,
      hasAudio: !!session.audioPath,
      hasImage: !!session.imagePath,
      hasVideo: !!session.videoPath,
      gestureCount: session.gestures?.length || 0,
    }
  }

  async generateNeurobullets(sessionId: string, userId: string) {
    const session = await this.getByIdForUser(sessionId, userId)

    // MVP transcript: placeholder if no whisper pipeline yet
    const transcript = session.transcript || session.notes || '(no transcript)'
    session.transcript = transcript
    await session.save()

    const bullets = await this.ollama.generateNeurobullets({
      title: session.title,
      notes: session.notes || '',
      transcript: transcript,
    })

    // store bullets
    await this.neuro.createMany(sessionId, bullets)
    return { ok: true, count: bullets.length, bullets }
  }
}
