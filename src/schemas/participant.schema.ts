import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ParticipantDocument = Participant &
  Document & {
    createdAt: Date;
    updatedAt: Date;
  };

export enum ParticipantRole {
  ADMIN = 'admin',
  MEMBER = 'member',
}

@Schema({ timestamps: true })
export class Participant {
  @Prop({ type: Types.ObjectId, ref: 'Conversation', required: true })
  conversationId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ enum: ParticipantRole, default: ParticipantRole.MEMBER })
  role: ParticipantRole;

  @Prop({ default: Date.now })
  joinedAt: Date;

  @Prop()
  leftAt?: Date;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isMuted: boolean;

  @Prop({ default: false })
  isPinned: boolean;
}

export const ParticipantSchema = SchemaFactory.createForClass(Participant);
