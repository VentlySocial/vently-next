import { Schema, Types, Model, Document, HydratedDocument } from 'mongoose';
import { createModel } from '.././index';
import { toMongooseId } from '../../utils/mongooseId';
import { MessagingConversationDTO, MessagingConversationType, MessagingMessageType } from '@/dal/dto/messaging.dto';

export interface MessagingLastMessageDocument {
  text: string;
  sender_id: Types.ObjectId;
  sender_name: string;
  sent_at: Date;
  type: MessagingMessageType;
}

export interface MessagingConversationDocument extends Document {
  _id: Types.ObjectId;
  type: MessagingConversationType;
  channel_id: string;
  name: string;
  image?: string;
  emoji?: string;
  created_by: Types.ObjectId;
  members: Types.ObjectId[];
  last_message?: MessagingLastMessageDocument;
  read_state: Map<string, Date>;
  created_at: Date;
  updated_at: Date;
}

type MessagingConversationModelType = Model<MessagingConversationDocument>;

const lastMessageSchema = new Schema<MessagingLastMessageDocument>({
  text: { type: String, required: true },
  sender_id: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
  sender_name: { type: String, required: true },
  sent_at: { type: Date, required: true },
  type: { type: String, required: true, enum: ['user', 'system'] },
}, { _id: false });

const messagingConversationSchema = new Schema<MessagingConversationDocument, MessagingConversationModelType>({
  _id: { type: Schema.Types.ObjectId, required: true, default: () => new Types.ObjectId() },
  type: { type: String, required: true, enum: ['group', 'private'] },
  channel_id: { type: String, required: true },
  name: { type: String, required: true, trim: true },
  image: { type: String, required: false },
  emoji: { type: String, required: false },
  created_by: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
  members: { type: [Schema.Types.ObjectId], required: true, default: [], ref: 'User' },
  last_message: { type: lastMessageSchema, required: false },
  read_state: { type: Map, of: Date, required: true, default: () => new Map() },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

// Unique compound index for idempotent conversation creation
messagingConversationSchema.index({ channel_id: 1, type: 1 }, { unique: true });

// List conversations for a user sorted by recency
messagingConversationSchema.index({ members: 1, 'last_message.sent_at': -1 });

export const MessagingConversationDocumentToDTO = (doc: MessagingConversationDocument): MessagingConversationDTO => {
  const readState: Record<string, Date> = {};
  if (doc.read_state) {
    for (const [key, value] of doc.read_state.entries()) {
      readState[key] = value;
    }
  }

  return {
    id: doc._id.toString(),
    type: doc.type,
    channel_id: doc.channel_id,
    name: doc.name,
    image: doc.image,
    emoji: doc.emoji,
    created_by: doc.created_by.toString(),
    members: doc.members.map((m) => m.toString()),
    last_message: doc.last_message ? {
      text: doc.last_message.text,
      sender_id: doc.last_message.sender_id.toString(),
      sender_name: doc.last_message.sender_name,
      sent_at: doc.last_message.sent_at,
      type: doc.last_message.type,
    } : undefined,
    read_state: readState,
    created_at: doc.created_at,
    updated_at: doc.updated_at,
  };
};

export const MessagingConversationDTOToDocument = (dto: MessagingConversationDTO): HydratedDocument<MessagingConversationDocument> => {
  const readState = new Map<string, Date>();
  if (dto.read_state) {
    for (const [key, value] of Object.entries(dto.read_state)) {
      readState.set(key, value);
    }
  }

  return new MessagingConversationModel({
    _id: dto.id ? toMongooseId(dto.id) : undefined,
    type: dto.type,
    channel_id: dto.channel_id,
    name: dto.name,
    image: dto.image,
    emoji: dto.emoji,
    created_by: toMongooseId(dto.created_by),
    members: dto.members.map((m) => toMongooseId(m)),
    last_message: dto.last_message ? {
      text: dto.last_message.text,
      sender_id: toMongooseId(dto.last_message.sender_id),
      sender_name: dto.last_message.sender_name,
      sent_at: dto.last_message.sent_at,
      type: dto.last_message.type,
    } : undefined,
    read_state: readState,
  });
};

export const MessagingConversationModel = createModel<MessagingConversationDocument>('MessagingConversation', messagingConversationSchema);
