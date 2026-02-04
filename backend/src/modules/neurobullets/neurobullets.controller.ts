import { Controller, Get, Query, UseGuards, Param } from '@nestjs/common'
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger'
import { JwtAuthGuard } from '../auth/jwt.guard'
import { NeurobulletsService } from './neurobullets.service'

@ApiTags('neurobullets')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('neurobullets')
export class NeurobulletsController {
  constructor(private neuro: NeurobulletsService) {}

  @Get()
  @ApiOperation({ summary: 'Search neurobullets' })
  list(@Query('q') q?: string) {
    return this.neuro.search(q)
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get neurobullets statistics' })
  getStats() {
    return this.neuro.getStats()
  }

  @Get('tags')
  @ApiOperation({ summary: 'Get all unique tags' })
  getTags() {
    return this.neuro.getAllTags()
  }

  @Get('session/:sessionId')
  @ApiOperation({ summary: 'Get all neurobullets for a session' })
  getBySession(@Param('sessionId') sessionId: string) {
    return this.neuro.getBySession(sessionId)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get neurobullet by ID' })
  getOne(@Param('id') id: string) {
    return this.neuro.getById(id)
  }
}
