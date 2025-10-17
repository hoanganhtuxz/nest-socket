import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpStatus,
  HttpCode,
  Put,
  Delete,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
  ApiBody,
} from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { EditMessageDto } from './dto/edit-message.dto';
import {
  ChatHistoryResponseDto,
  ConversationResponseDto,
  MessageResponseDto,
} from './dto/chat-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthUser } from '../auth/interfaces/auth-user.interface';

@ApiTags('Chat')
@Controller('chat')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('conversations')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new conversation' })
  @ApiBody({ type: CreateConversationDto })
  @ApiResponse({
    status: 201,
    description: 'Conversation created successfully',
    type: ConversationResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createConversation(
    @Body() createConversationDto: CreateConversationDto,
    @Request() req: { user: AuthUser },
  ): Promise<ConversationResponseDto> {
    return this.chatService.createConversation(
      createConversationDto,
      req.user.userId,
    );
  }

  @Get('conversations')
  @ApiOperation({ summary: 'Get user conversations' })
  @ApiResponse({
    status: 200,
    description: 'Conversations retrieved successfully',
    type: [ConversationResponseDto],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getUserConversations(
    @Request() req: { user: AuthUser },
  ): Promise<ConversationResponseDto[]> {
    return this.chatService.getUserConversations(req.user.userId);
  }

  @Get('conversations/:id')
  @ApiOperation({ summary: 'Get conversation by ID' })
  @ApiParam({
    name: 'id',
    description: 'Conversation ID',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiResponse({
    status: 200,
    description: 'Conversation retrieved successfully',
    type: ConversationResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Conversation not found' })
  async getConversationById(
    @Param('id') id: string,
    @Request() req: { user: AuthUser },
  ): Promise<ConversationResponseDto> {
    return this.chatService.getConversationById(id, req.user.userId);
  }

  @Post('conversations/:id/messages')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Send a message to conversation' })
  @ApiParam({
    name: 'id',
    description: 'Conversation ID',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiBody({ type: SendMessageDto })
  @ApiResponse({
    status: 201,
    description: 'Message sent successfully',
    type: MessageResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - not a participant' })
  @ApiResponse({ status: 404, description: 'Conversation not found' })
  async sendMessage(
    @Param('id') conversationId: string,
    @Body() sendMessageDto: SendMessageDto,
    @Request() req: { user: AuthUser },
  ): Promise<MessageResponseDto> {
    return this.chatService.sendMessage(
      conversationId,
      req.user.userId,
      sendMessageDto,
    );
  }

  @Get('conversations/:id/messages')
  @ApiOperation({ summary: 'Get chat history' })
  @ApiParam({
    name: 'id',
    description: 'Conversation ID',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiQuery({
    name: 'page',
    description: 'Page number',
    required: false,
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    description: 'Number of messages per page',
    required: false,
    example: 50,
  })
  @ApiResponse({
    status: 200,
    description: 'Chat history retrieved successfully',
    type: ChatHistoryResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - not a participant' })
  @ApiResponse({ status: 404, description: 'Conversation not found' })
  async getChatHistory(
    @Param('id') conversationId: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '50',
    @Request() req: { user: AuthUser },
  ): Promise<ChatHistoryResponseDto> {
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    return this.chatService.getChatHistory(
      conversationId,
      req.user.userId,
      pageNum,
      limitNum,
    );
  }

  @Put('messages/:id/read')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mark message as read' })
  @ApiParam({
    name: 'id',
    description: 'Message ID',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiResponse({
    status: 200,
    description: 'Message marked as read',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Message marked as read' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Message not found' })
  async markMessageAsRead(
    @Param('id') messageId: string,
    @Request() req: { user: AuthUser },
  ): Promise<{ message: string }> {
    await this.chatService.markMessageAsRead(messageId, req.user.userId);
    return { message: 'Message marked as read' };
  }

  @Put('conversations/:id/read')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mark all messages in conversation as read' })
  @ApiParam({
    name: 'id',
    description: 'Conversation ID',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiResponse({
    status: 200,
    description: 'All messages marked as read',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'All messages marked as read' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Conversation not found' })
  async markConversationAsRead(
    @Param('id') conversationId: string,
    @Request() req: { user: AuthUser },
  ): Promise<{ message: string }> {
    await this.chatService.markConversationAsRead(
      conversationId,
      req.user.userId,
    );
    return { message: 'All messages marked as read' };
  }

  @Put('messages/:id')
  @ApiOperation({ summary: 'Edit a message' })
  @ApiParam({
    name: 'id',
    description: 'Message ID',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiBody({ type: EditMessageDto })
  @ApiResponse({
    status: 200,
    description: 'Message edited successfully',
    type: MessageResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Message not found' })
  async editMessage(
    @Param('id') messageId: string,
    @Body() editMessageDto: EditMessageDto,
    @Request() req: { user: AuthUser },
  ): Promise<MessageResponseDto> {
    return this.chatService.editMessage(
      messageId,
      req.user.userId,
      editMessageDto.content,
    );
  }

  @Delete('messages/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a message' })
  @ApiParam({
    name: 'id',
    description: 'Message ID',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiResponse({
    status: 200,
    description: 'Message deleted successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Message deleted successfully' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Message not found' })
  async deleteMessage(
    @Param('id') messageId: string,
    @Request() req: { user: AuthUser },
  ): Promise<{ message: string }> {
    await this.chatService.deleteMessage(messageId, req.user.userId);
    return { message: 'Message deleted successfully' };
  }
}
