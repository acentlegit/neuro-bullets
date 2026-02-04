import { Controller, Post, Get, Put, Delete, UseGuards, Req, UploadedFiles, UseInterceptors, Body, Param, Query } from '@nestjs/common'
import { ApiBearerAuth, ApiConsumes, ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger'
import { JwtAuthGuard } from '../auth/jwt.guard'
import { AnyFilesInterceptor } from '@nestjs/platform-express'
import { diskStorage } from 'multer'
import * as path from 'path'
import * as fs from 'fs'
import { SessionsService } from './sessions.service'
import { UpdateSessionDto } from './dto'

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
}

@ApiTags('sessions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('sessions')
export class SessionsController {
  constructor(private sessions: SessionsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new session with media uploads' })
  @ApiResponse({ status: 201, description: 'Session created successfully' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor({
    storage: diskStorage({
      destination: (req, file, cb) => {
        const uploadDir = process.env.UPLOAD_DIR || './uploads'
        ensureDir(uploadDir)
        cb(null, uploadDir)
      },
      filename: (req, file, cb) => {
        const unique = Date.now() + '-' + Math.round(Math.random()*1e9)
        cb(null, unique + '-' + file.originalname.replace(/\s+/g,'_'))
      }
    })
  }))
  async create(@Req() req: any, @UploadedFiles() files: Array<any>, @Body() body: any) {
    const byField = (name: string) => files?.find(f => f.fieldname === name)?.path

    const session = await this.sessions.create({
      title: body.title,
      notes: body.notes,
      createdBy: req.user.sub,
      gestures: body.gestures ? JSON.parse(body.gestures) : [],
      audioPath: byField('audio'),
      imagePath: byField('image'),
      videoPath: byField('video'),
    })
    return session
  }

  @Get()
  @ApiOperation({ summary: 'Get all sessions for current user' })
  async getAll(@Req() req: any, @Query('limit') limit?: string, @Query('skip') skip?: string) {
    return this.sessions.getAllForUser(req.user.sub, {
      limit: limit ? parseInt(limit) : 50,
      skip: skip ? parseInt(skip) : 0
    })
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get session by ID' })
  async getOne(@Param('id') id: string, @Req() req: any) {
    return this.sessions.getByIdForUser(id, req.user.sub)
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update session' })
  async update(@Param('id') id: string, @Req() req: any, @Body() dto: UpdateSessionDto) {
    return this.sessions.update(id, req.user.sub, dto)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete session' })
  async delete(@Param('id') id: string, @Req() req: any) {
    return this.sessions.delete(id, req.user.sub)
  }

  @Post(':id/generate')
  @ApiOperation({ summary: 'Generate neurobullets using AI' })
  @ApiResponse({ status: 200, description: 'Neurobullets generated successfully' })
  async generate(@Param('id') id: string, @Req() req: any) {
    return this.sessions.generateNeurobullets(id, req.user.sub)
  }

  @Get(':id/stats')
  @ApiOperation({ summary: 'Get session statistics' })
  async getStats(@Param('id') id: string, @Req() req: any) {
    return this.sessions.getStats(id, req.user.sub)
  }
}
