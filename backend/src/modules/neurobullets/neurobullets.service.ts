import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model, Types } from 'mongoose'
import { NeuroBullet } from './neurobullet.schema'

@Injectable()
export class NeurobulletsService {
  constructor(@InjectModel(NeuroBullet.name) private model: Model<NeuroBullet>) {}

  async createMany(sessionId: string, bullets: Array<{title:string; contextSummary?:string; decision?:string; tags?:string[]}>) {
    const docs = bullets.map(b => ({
      sessionId: new Types.ObjectId(sessionId),
      title: b.title,
      contextSummary: b.contextSummary,
      decision: b.decision,
      tags: b.tags || []
    }))
    return this.model.insertMany(docs)
  }

  async search(q?: string, userId?: string) {
    const query: any = {}
    
    if (q) {
      const regex = new RegExp(q, 'i')
      query.$or = [
        { title: regex },
        { contextSummary: regex },
        { decision: regex },
        { tags: regex }
      ]
    }

    return this.model.find(query)
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('sessionId')
      .exec()
  }

  async getById(id: string) {
    return this.model.findById(id).populate('sessionId').exec()
  }

  async countBySession(sessionId: string) {
    return this.model.countDocuments({ sessionId: new Types.ObjectId(sessionId) }).exec()
  }

  async deleteBySession(sessionId: string) {
    return this.model.deleteMany({ sessionId: new Types.ObjectId(sessionId) }).exec()
  }

  async getBySession(sessionId: string) {
    return this.model.find({ sessionId: new Types.ObjectId(sessionId) })
      .sort({ createdAt: -1 })
      .exec()
  }

  async getAllTags() {
    const bullets = await this.model.find().select('tags').exec()
    const allTags = bullets.flatMap(b => b.tags || [])
    const uniqueTags = [...new Set(allTags)]
    return uniqueTags.sort()
  }

  async getStats() {
    const total = await this.model.countDocuments().exec()
    const tags = await this.getAllTags()
    return {
      totalBullets: total,
      uniqueTags: tags.length,
      topTags: tags.slice(0, 10)
    }
  }
}
