import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { MessageType } from '../../schemas/message.schema';

export class SendMessageDto {
  @ApiProperty({
    description: 'Content of the message',
    example: 'Hello, how are you?',
  })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({
    description: 'Type of the message',
    enum: MessageType,
    example: 'text',
    required: false,
    default: 'text',
  })
  @IsEnum(MessageType)
  @IsOptional()
  type?: MessageType;

  @ApiProperty({
    description: 'URL of the file (for file/image messages)',
    required: false,
    example: 'https://example.com/file.pdf',
  })
  @IsOptional()
  @IsString()
  fileUrl?: string;

  @ApiProperty({
    description: 'Name of the file (for file/image messages)',
    required: false,
    example: 'document.pdf',
  })
  @IsOptional()
  @IsString()
  fileName?: string;

  @ApiProperty({
    description: 'ID of the message being replied to',
    required: false,
    example: '507f1f77bcf86cd799439011',
  })
  @IsOptional()
  @IsString()
  replyTo?: string;
}
