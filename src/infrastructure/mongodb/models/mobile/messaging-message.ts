import { Schema, Types, Model, Document, HydratedDocument } from 'mongoose';
import { createModel } from '.././index';
import { toMongooseId } from '../../utils/mongooseId';
import { MessagingMessageDTO, MessagingMessageType } from '@/dal/dto/messaging.dto';

export interface MessagingMessageDocument extends Document {
  _id: Types.ObjectId;
  conversation_id: Types.ObjectId;
  sender_id: Types.ObjectId;
  text: string;
  type: MessagingMessageType;
  created_at: Date;
}

type MessagingMessageModelType = Model<MessagingMessageDocument>;

const messagingMessageSchema = new Schema<MessagingMessageDocument, MessagingMessageModelType>({
  _id: { type: Schema.Types.ObjectId, required: true, default: () => new Types.ObjectId() },
  conversation_id: { type: Schema.Types.ObjectId, required: true, ref: 'MessagingConversation' },
  sender_id: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
  text: { type: String, required: true },
  type: { type: String, required: true, enum: ['user', 'system'], default: 'user' },
}, { timestamps: { createdAt: 'created_at', updatedAt: false } });

// Paginated message history (keyset pagination)
messagingMessageSchema.index({ conversation_id: 1, created_at: -1 });

export const MessagingMessageDocumentToDTO = (doc: MessagingMessageDocument): MessagingMessageDTO => ({
  id: doc._id.toString(),
  conversation_id: doc.conversation_id.toString(),
  sender_id: doc.sender_id.toString(),
  text: doc.text,
  type: doc.type,
  created_at: doc.created_at,
});

export const MessagingMessageDTOToDocument = (dto: MessagingMessageDTO): HydratedDocument<MessagingMessageDocument> => {
  return new MessagingMessageModel({
    _id: dto.id ? toMongooseId(dto.id) : undefined,
    conversation_id: toMongooseId(dto.conversation_id),
    sender_id: toMongooseId(dto.sender_id),
    text: dto.text,
    type: dto.type,
    created_at: dto.created_at,
  });
};

export const MessagingMessageModel = createModel<MessagingMessageDocument>('MessagingMessage', messagingMessageSchema);
