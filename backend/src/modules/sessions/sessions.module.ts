import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { Session, SessionSchema } from './session.schema'
import { SessionsController } from './sessions.controller'
import { SessionsService } from './sessions.service'
import { NeurobulletsModule } from '../neurobullets/neurobullets.module'

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Session.name, schema: SessionSchema }]),
    NeurobulletsModule,
  ],
  controllers: [SessionsController],
  providers: [SessionsService],
})
export class SessionsModule {}
