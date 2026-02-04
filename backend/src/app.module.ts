import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { MongooseModule } from '@nestjs/mongoose'
import { AuthModule } from './modules/auth/auth.module'
import { UsersModule } from './modules/users/users.module'
import { SessionsModule } from './modules/sessions/sessions.module'
import { NeurobulletsModule } from './modules/neurobullets/neurobullets.module'
import { RedisModule } from './modules/redis/redis.module'
import { AnalyticsModule } from './modules/analytics/analytics.module'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.MONGO_URI || 'mongodb://localhost:27017/ete'),
    RedisModule,
    AuthModule,
    UsersModule,
    SessionsModule,
    NeurobulletsModule,
    AnalyticsModule,
  ],
})
export class AppModule {}
