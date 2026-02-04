import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { AnalyticsController } from './analytics.controller'
import { AnalyticsService } from './analytics.service'
import { Session, SessionSchema } from '../sessions/session.schema'
import { NeuroBullet, NeuroBulletSchema } from '../neurobullets/neurobullet.schema'

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Session.name, schema: SessionSchema },
      { name: NeuroBullet.name, schema: NeuroBulletSchema },
    ]),
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
