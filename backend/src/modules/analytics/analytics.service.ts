import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model, Types } from 'mongoose'
import { Session } from '../sessions/session.schema'
import { NeuroBullet } from '../neurobullets/neurobullet.schema'

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectModel(Session.name) private sessionModel: Model<Session>,
    @InjectModel(NeuroBullet.name) private bulletModel: Model<NeuroBullet>,
  ) {}

  async getDashboardStats(userId: string) {
    const userObjectId = new Types.ObjectId(userId)
    
    const totalSessions = await this.sessionModel.countDocuments({ createdBy: userObjectId })
    const totalBullets = await this.bulletModel.countDocuments()
    
    const recentSessions = await this.sessionModel
      .find({ createdBy: userObjectId })
      .sort({ createdAt: -1 })
      .limit(5)
      .exec()

    const allBullets = await this.bulletModel.find().select('tags').exec()
    const allTags = allBullets.flatMap(b => b.tags || [])
    const tagCounts: Record<string, number> = {}
    allTags.forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1
    })
    const topTags = Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag, count]) => ({ tag, count }))

    return {
      totalSessions,
      totalBullets,
      recentSessions,
      topTags,
      uniqueTags: Object.keys(tagCounts).length
    }
  }

  async getRecentActivity(userId: string) {
    const userObjectId = new Types.ObjectId(userId)
    
    const sessions = await this.sessionModel
      .find({ createdBy: userObjectId })
      .sort({ createdAt: -1 })
      .limit(20)
      .exec()

    const activity = sessions.map(s => ({
      type: 'session_created',
      sessionId: s._id,
      title: s.title,
      timestamp: s.createdAt
    }))

    return activity
  }

  async getLearningTrends(userId: string) {
    const userObjectId = new Types.ObjectId(userId)
    
    // Get sessions grouped by date
    const sessions = await this.sessionModel
      .find({ createdBy: userObjectId })
      .sort({ createdAt: 1 })
      .exec()

    const sessionsByDate: Record<string, number> = {}
    sessions.forEach(s => {
      const date = s.createdAt.toISOString().split('T')[0]
      sessionsByDate[date] = (sessionsByDate[date] || 0) + 1
    })

    const trend = Object.entries(sessionsByDate).map(([date, count]) => ({
      date,
      sessions: count
    }))

    return {
      trend,
      totalDays: Object.keys(sessionsByDate).length,
      averagePerDay: sessions.length / Math.max(Object.keys(sessionsByDate).length, 1)
    }
  }
}
