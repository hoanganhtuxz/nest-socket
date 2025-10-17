import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Conversation,
  ConversationDocument,
  ConversationType,
} from '../schemas/conversation.schema';
import {
  Message,
  MessageDocument,
  MessageType,
} from '../schemas/message.schema';
import {
  Participant,
  ParticipantDocument,
  ParticipantRole,
} from '../schemas/participant.schema';
import { User, UserDocument } from '../schemas/user.schema';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { SendMessageDto } from './dto/send-message.dto';
import {
  ChatHistoryResponseDto,
  ConversationResponseDto,
  MessageResponseDto,
} from './dto/chat-response.dto';

@Injectable()
export class ChatService {
  constructor(
    @InjectModel(Conversation.name)
    private conversationModel: Model<ConversationDocument>,
    @InjectModel(Message.name) private messageModel: Model<MessageDocument>,
    @InjectModel(Participant.name)
    private participantModel: Model<ParticipantDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async createConversation(
    createConversationDto: CreateConversationDto,
    createdBy: string,
  ): Promise<ConversationResponseDto> {
    const { type, participantIds, name, description, avatar } =
      createConversationDto;

    // Validate participants exist
    const participants = await this.userModel.find({
      _id: { $in: participantIds.map((id) => new Types.ObjectId(id)) },
    });

    if (participants.length !== participantIds.length) {
      throw new BadRequestException('One or more participants not found');
    }

    // For private conversations, check if it already exists
    if (type === ConversationType.PRIVATE) {
      if (participantIds.length !== 2) {
        throw new BadRequestException(
          'Private conversations must have exactly 2 participants',
        );
      }

      const existingConversation = await this.conversationModel.findOne({
        type: ConversationType.PRIVATE,
        participants: {
          $all: participantIds.map((id) => new Types.ObjectId(id)),
        },
      });

      if (existingConversation) {
        return this.mapConversationToResponse(existingConversation);
      }
    }

    // Create conversation
    const conversation = new this.conversationModel({
      type,
      participants: participantIds.map((id) => new Types.ObjectId(id)),
      name,
      description,
      avatar,
      createdBy: new Types.ObjectId(createdBy),
    });

    const savedConversation = await conversation.save();

    // Create participants
    const participantPromises = participantIds.map(async (participantId) => {
      const role =
        participantId === createdBy
          ? ParticipantRole.ADMIN
          : ParticipantRole.MEMBER;
      return new this.participantModel({
        conversationId: savedConversation._id,
        userId: new Types.ObjectId(participantId),
        role,
      }).save();
    });

    await Promise.all(participantPromises);

    return this.mapConversationToResponse(savedConversation);
  }

  async getUserConversations(
    userId: string,
  ): Promise<ConversationResponseDto[]> {
    const conversations = await this.conversationModel
      .find({
        participants: new Types.ObjectId(userId),
        isActive: true,
      })
      .populate('lastMessage')
      .populate('participants', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .sort({ updatedAt: -1 });

    return conversations.map((conversation) =>
      this.mapConversationToResponse(conversation),
    );
  }

  async getConversationById(
    conversationId: string,
    userId: string,
  ): Promise<ConversationResponseDto> {
    const conversation = await this.conversationModel
      .findOne({
        _id: new Types.ObjectId(conversationId),
        participants: new Types.ObjectId(userId),
        isActive: true,
      })
      .populate('lastMessage')
      .populate('participants', 'name email avatar')
      .populate('createdBy', 'name email avatar');

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    return this.mapConversationToResponse(conversation);
  }

  async sendMessage(
    conversationId: string,
    senderId: string,
    sendMessageDto: SendMessageDto,
  ): Promise<MessageResponseDto> {
    // Check if user is participant
    const isParticipant = await this.isUserParticipant(
      conversationId,
      senderId,
    );
    if (!isParticipant) {
      throw new ForbiddenException(
        'You are not a participant in this conversation',
      );
    }

    const {
      content,
      type = MessageType.TEXT,
      fileUrl,
      fileName,
      replyTo,
    } = sendMessageDto;

    // Validate reply message if provided
    if (replyTo) {
      const replyMessage = await this.messageModel.findOne({
        _id: new Types.ObjectId(replyTo),
        conversationId: new Types.ObjectId(conversationId),
      });
      if (!replyMessage) {
        throw new NotFoundException('Reply message not found');
      }
    }

    // Create message
    const message = new this.messageModel({
      conversationId: new Types.ObjectId(conversationId),
      senderId: new Types.ObjectId(senderId),
      content,
      type,
      fileUrl,
      fileName,
      replyTo: replyTo ? new Types.ObjectId(replyTo) : undefined,
      readBy: [new Types.ObjectId(senderId)],
    });

    const savedMessage = await message.save();

    // Update conversation's last message
    await this.conversationModel.updateOne(
      { _id: new Types.ObjectId(conversationId) },
      { lastMessage: savedMessage._id },
    );

    return this.mapMessageToResponse(savedMessage);
  }

  async getChatHistory(
    conversationId: string,
    userId: string,
    page: number = 1,
    limit: number = 50,
  ): Promise<ChatHistoryResponseDto> {
    // Check if user is participant
    const isParticipant = await this.isUserParticipant(conversationId, userId);
    if (!isParticipant) {
      throw new ForbiddenException(
        'You are not a participant in this conversation',
      );
    }

    // Get conversation
    const conversation = await this.getConversationById(conversationId, userId);

    // Get messages with pagination
    const skip = (page - 1) * limit;
    const messages = await this.messageModel
      .find({
        conversationId: new Types.ObjectId(conversationId),
        isDeleted: false,
      })
      .populate('senderId', 'name email avatar')
      .populate('replyTo')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalMessages = await this.messageModel.countDocuments({
      conversationId: new Types.ObjectId(conversationId),
      isDeleted: false,
    });

    return {
      conversation,
      messages: messages.map((message) => this.mapMessageToResponse(message)),
      totalMessages,
      page,
      limit,
    };
  }

  async markMessageAsRead(messageId: string, userId: string): Promise<void> {
    await this.messageModel.updateOne(
      {
        _id: new Types.ObjectId(messageId),
        readBy: { $ne: new Types.ObjectId(userId) },
      },
      {
        $addToSet: { readBy: new Types.ObjectId(userId) },
      },
    );
  }

  async markConversationAsRead(
    conversationId: string,
    userId: string,
  ): Promise<void> {
    await this.messageModel.updateMany(
      {
        conversationId: new Types.ObjectId(conversationId),
        readBy: { $ne: new Types.ObjectId(userId) },
      },
      {
        $addToSet: { readBy: new Types.ObjectId(userId) },
      },
    );
  }

  async isUserParticipant(
    conversationId: string,
    userId: string,
  ): Promise<boolean> {
    const conversation = await this.conversationModel.findOne({
      _id: new Types.ObjectId(conversationId),
      participants: new Types.ObjectId(userId),
      isActive: true,
    });
    return !!conversation;
  }

  async deleteMessage(messageId: string, userId: string): Promise<void> {
    const message = await this.messageModel.findOne({
      _id: new Types.ObjectId(messageId),
      senderId: new Types.ObjectId(userId),
    });

    if (!message) {
      throw new NotFoundException(
        'Message not found or you are not the sender',
      );
    }

    await this.messageModel.updateOne(
      { _id: new Types.ObjectId(messageId) },
      {
        isDeleted: true,
        deletedAt: new Date(),
        content: 'This message was deleted',
      },
    );
  }

  async editMessage(
    messageId: string,
    userId: string,
    newContent: string,
  ): Promise<MessageResponseDto> {
    const message = await this.messageModel.findOne({
      _id: new Types.ObjectId(messageId),
      senderId: new Types.ObjectId(userId),
      isDeleted: false,
    });

    if (!message) {
      throw new NotFoundException(
        'Message not found or you are not the sender',
      );
    }

    await this.messageModel.updateOne(
      { _id: new Types.ObjectId(messageId) },
      {
        content: newContent,
        isEdited: true,
        editedAt: new Date(),
      },
    );

    const updatedMessage = await this.messageModel.findById(messageId);
    return this.mapMessageToResponse(updatedMessage);
  }

  private mapConversationToResponse(
    conversation: ConversationDocument,
  ): ConversationResponseDto {
    return {
      id: conversation._id.toString(),
      type: conversation.type,
      participants: conversation.participants.map((p) => p.toString()),
      name: conversation.name,
      description: conversation.description,
      avatar: conversation.avatar,
      createdBy: conversation.createdBy.toString(),
      lastMessage: conversation.lastMessage
        ? this.mapMessageToResponse(conversation.lastMessage as any)
        : undefined,
      isActive: conversation.isActive,
      createdAt: conversation.createdAt,
      updatedAt: conversation.updatedAt,
    };
  }

  private mapMessageToResponse(message: MessageDocument): MessageResponseDto {
    return {
      id: message._id.toString(),
      conversationId: message.conversationId.toString(),
      senderId: message.senderId.toString(),
      content: message.content,
      type: message.type,
      fileUrl: message.fileUrl,
      fileName: message.fileName,
      readBy: message.readBy.map((id) => id.toString()),
      replyTo: message.replyTo?.toString(),
      isEdited: message.isEdited,
      isDeleted: message.isDeleted,
      editedAt: message.editedAt,
      deletedAt: message.deletedAt,
      createdAt: message.createdAt,
      updatedAt: message.updatedAt,
    };
  }
}
