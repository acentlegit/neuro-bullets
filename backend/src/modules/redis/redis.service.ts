import { Injectable, Logger } from '@nestjs/common'
import Redis from 'ioredis'

@Injectable()
export class RedisService {
  client: Redis | null = null
  private readonly logger = new Logger(RedisService.name)

  constructor() {
    const host = process.env.REDIS_HOST || 'localhost'
    const port = Number(process.env.REDIS_PORT || 6379)
    try {
      this.client = new Redis({ 
        host, 
        port,
        retryStrategy: () => null, // Don't retry on connection failure
        maxRetriesPerRequest: 1,
        lazyConnect: true
      })
      this.client.connect().catch((err) => {
        const message = err instanceof Error ? err.message : String(err)
        this.logger.warn(`Redis connection failed: ${message}. Continuing without Redis.`)
        this.client = null
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      this.logger.warn(`Redis initialization failed: ${message}. Continuing without Redis.`)
      this.client = null
    }
  }
}
