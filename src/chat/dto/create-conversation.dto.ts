import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ConversationType } from '../../schemas/conversation.schema';

export class CreateConversationDto {
  @ApiProperty({
    description: 'Type of conversation',
    enum: ConversationType,
    example: 'private',
  })
  @IsEnum(ConversationType)
  @IsNotEmpty()
  type: ConversationType;

  @ApiProperty({
    description: 'Array of participant user IDs',
    type: [String],
    example: ['507f1f77bcf86cd799439011', '507f1f77bcf86cd799439012'],
  })
  @IsArray()
  @IsNotEmpty()
  participantIds: string[];

  @ApiProperty({
    description: 'Name of the conversation (optional for group chats)',
    required: false,
    example: 'My Group Chat',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    description: 'Description of the conversation (optional)',
    required: false,
    example: 'A group for discussing projects',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Avatar URL of the conversation (optional)',
    required: false,
    example: 'https://example.com/avatar.jpg',
  })
  @IsOptional()
  @IsString()
  avatar?: string;
}
