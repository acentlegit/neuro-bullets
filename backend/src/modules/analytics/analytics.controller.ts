import { Controller, Get, UseGuards, Req } from '@nestjs/common'
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger'
import { JwtAuthGuard } from '../auth/jwt.guard'
import { AnalyticsService } from './analytics.service'

@ApiTags('analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private analytics: AnalyticsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get dashboard analytics' })
  async getDashboard(@Req() req: any) {
    return this.analytics.getDashboardStats(req.user.sub)
  }

  @Get('activity')
  @ApiOperation({ summary: 'Get recent activity' })
  async getActivity(@Req() req: any) {
    return this.analytics.getRecentActivity(req.user.sub)
  }

  @Get('trends')
  @ApiOperation({ summary: 'Get learning trends' })
  async getTrends(@Req() req: any) {
    return this.analytics.getLearningTrends(req.user.sub)
  }
}
