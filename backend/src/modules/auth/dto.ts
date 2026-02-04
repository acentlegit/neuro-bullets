import { ApiProperty } from '@nestjs/swagger'
import { IsEmail, IsIn, IsString, MinLength } from 'class-validator'

export class RegisterDto {
  @ApiProperty() @IsEmail() email!: string
  @ApiProperty() @IsString() @MinLength(6) password!: string
  @ApiProperty({ enum: ['MENTOR','PROTEGE'] }) @IsIn(['MENTOR','PROTEGE']) role!: 'MENTOR'|'PROTEGE'
}

export class LoginDto {
  @ApiProperty() @IsEmail() email!: string
  @ApiProperty() @IsString() password!: string
}
