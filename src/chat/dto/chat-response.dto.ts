import { ApiProperty } from '@nestjs/swagger';

export class MessageResponseDto {
  @ApiProperty({
    description: 'Message ID',
    example: '507f1f77bcf86cd799439011',
  })
  id: string;

  @ApiProperty({
    description: 'Conversation ID',
    example: '507f1f77bcf86cd799439012',
  })
  conversationId: string;

  @ApiProperty({
    description: 'Sender user ID',
    example: '507f1f77bcf86cd799439013',
  })
  senderId: string;

  @ApiProperty({
    description: 'Message content',
    example: 'Hello, how are you?',
  })
  content: string;

  @ApiProperty({ description: 'Message type', example: 'text' })
  type: string;

  @ApiProperty({
    description: 'File URL (if applicable)',
    required: false,
    example: 'https://example.com/file.pdf',
  })
  fileUrl?: string;

  @ApiProperty({
    description: 'File name (if applicable)',
    required: false,
    example: 'document.pdf',
  })
  fileName?: string;

  @ApiProperty({
    description: 'Array of user IDs who have read this message',
    type: [String],
    example: ['507f1f77bcf86cd799439013'],
  })
  readBy: string[];

  @ApiProperty({
    description: 'ID of the message being replied to',
    required: false,
    example: '507f1f77bcf86cd799439014',
  })
  replyTo?: string;

  @ApiProperty({
    description: 'Whether the message has been edited',
    example: false,
  })
  isEdited: boolean;

  @ApiProperty({
    description: 'Whether the message has been deleted',
    example: false,
  })
  isDeleted: boolean;

  @ApiProperty({
    description: 'When the message was edited',
    required: false,
    example: '2023-12-01T10:30:00Z',
  })
  editedAt?: Date;

  @ApiProperty({
    description: 'When the message was deleted',
    required: false,
    example: '2023-12-01T10:30:00Z',
  })
  deletedAt?: Date;

  @ApiProperty({
    description: 'When the message was created',
    example: '2023-12-01T10:00:00Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'When the message was last updated',
    example: '2023-12-01T10:00:00Z',
  })
  updatedAt: Date;
}

export class ConversationResponseDto {
  @ApiProperty({
    description: 'Conversation ID',
    example: '507f1f77bcf86cd799439012',
  })
  id: string;

  @ApiProperty({ description: 'Conversation type', example: 'private' })
  type: string;

  @ApiProperty({
    description: 'Array of participant user IDs',
    type: [String],
    example: ['507f1f77bcf86cd799439011', '507f1f77bcf86cd799439012'],
  })
  participants: string[];

  @ApiProperty({
    description: 'Conversation name',
    required: false,
    example: 'My Group Chat',
  })
  name?: string;

  @ApiProperty({
    description: 'Conversation description',
    required: false,
    example: 'A group for discussing projects',
  })
  description?: string;

  @ApiProperty({
    description: 'Conversation avatar URL',
    required: false,
    example: 'https://example.com/avatar.jpg',
  })
  avatar?: string;

  @ApiProperty({
    description: 'ID of the user who created the conversation',
    example: '507f1f77bcf86cd799439011',
  })
  createdBy: string;

  @ApiProperty({
    description: 'Last message in the conversation',
    required: false,
    type: MessageResponseDto,
  })
  lastMessage?: MessageResponseDto;

  @ApiProperty({
    description: 'Whether the conversation is active',
    example: true,
  })
  isActive: boolean;

  @ApiProperty({
    description: 'When the conversation was created',
    example: '2023-12-01T10:00:00Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'When the conversation was last updated',
    example: '2023-12-01T10:00:00Z',
  })
  updatedAt: Date;
}

export class ChatHistoryResponseDto {
  @ApiProperty({
    description: 'Conversation details',
    type: ConversationResponseDto,
  })
  conversation: ConversationResponseDto;

  @ApiProperty({ description: 'Array of messages', type: [MessageResponseDto] })
  messages: MessageResponseDto[];

  @ApiProperty({ description: 'Total number of messages', example: 150 })
  totalMessages: number;

  @ApiProperty({ description: 'Current page number', example: 1 })
  page: number;

  @ApiProperty({ description: 'Number of messages per page', example: 50 })
  limit: number;
}
