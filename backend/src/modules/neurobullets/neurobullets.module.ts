import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { NeuroBullet, NeuroBulletSchema } from './neurobullet.schema'
import { NeurobulletsController } from './neurobullets.controller'
import { NeurobulletsService } from './neurobullets.service'
import { OllamaService } from './ollama.service'

@Module({
  imports: [MongooseModule.forFeature([{ name: NeuroBullet.name, schema: NeuroBulletSchema }])],
  controllers: [NeurobulletsController],
  providers: [NeurobulletsService, OllamaService],
  exports: [NeurobulletsService, OllamaService],
})
export class NeurobulletsModule {}
