import { ApiProperty } from '@nestjs/swagger'
import { IsString, IsOptional, IsArray } from 'class-validator'

export class CreateSessionDto {
  @ApiProperty()
  @IsString()
  title!: string

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  notes?: string

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  gestures?: string

  @ApiProperty({ type: 'string', format: 'binary', required: false })
  @IsOptional()
  audio?: any

  @ApiProperty({ type: 'string', format: 'binary', required: false })
  @IsOptional()
  image?: any

  @ApiProperty({ type: 'string', format: 'binary', required: false })
  @IsOptional()
  video?: any
}

export class UpdateSessionDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  title?: string

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  notes?: string

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  tags?: string[]
}
