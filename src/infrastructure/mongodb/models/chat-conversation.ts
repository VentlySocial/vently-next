import { Schema, Types, Model, HydratedDocument, Document } from 'mongoose';
import { createModel, toMongooseId } from './index';
import { ChatConversationDTO } from '@/dal/dto/chat.dto';

export interface ChatMessageDocument {
    _id: Types.ObjectId;
    content: string;
    role: 'user' | 'assistant';
    timestamp: Date;
}

type ChatConversationModelType = Model<ChatConversationDocument>;

export interface ChatConversationDocument extends Document {
    _id: Types.ObjectId;
    title: string;
    messages: ChatMessageDocument[];
    identity_id: string;
    conversation_type: 'web' | 'sms';
    created_at: Date;
    updated_at: Date;
}

const chatMessageSchema = new Schema<ChatMessageDocument>({
    _id: {
        type: Schema.Types.ObjectId,
        required: true,
        default: () => new Types.ObjectId(),
    },
    content: {
        type: String,
        required: true,
        trim: true,
    },
    role: {
        type: String,
        required: true,
        enum: ['user', 'assistant'],
    },
    timestamp: {
        type: Date,
        required: true,
        default: () => new Date(),
    },
}, { _id: false });

const chatConversationSchema = new Schema<ChatConversationDocument, ChatConversationModelType>({
    _id: {
        type: Schema.Types.ObjectId,
        required: true,
        default: () => new Types.ObjectId(),
    },
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100,
    },
    messages: {
        type: [chatMessageSchema],
        required: true,
        default: [],
    },
    identity_id: {
        type: String,
        required: true,
    },
    conversation_type: {
        type: String,
        required: true,
        enum: ['web', 'sms'],
    },
    created_at: {
        type: Date,
        required: true,
        default: () => new Date(),
    },
    updated_at: {
        type: Date,
        required: true,
        default: () => new Date(),
    },
}, { timestamps: true });

export const ChatConversationDocumentToDTO = (conversation: ChatConversationDocument): ChatConversationDTO => {
    return {
        id: conversation._id.toString(),
        title: conversation.title,
        messages: conversation.messages.map(msg => ({
            id: msg._id.toString(),
            content: msg.content,
            role: msg.role,
            timestamp: new Date(msg.timestamp),
        })),
        identity_id: conversation.identity_id,
        conversation_type: conversation.conversation_type,
        created_at: new Date(conversation.created_at),
        updated_at: new Date(conversation.updated_at),
    };
};

export const ChatConversationDTOToChatConversationDocument = (conversationDTO: ChatConversationDTO): HydratedDocument<ChatConversationDocument> => {
    return new ChatConversationModel({
        _id: conversationDTO.id ? toMongooseId(conversationDTO.id) : undefined,
        title: conversationDTO.title,
        messages: conversationDTO.messages.map(msg => ({
            _id: msg.id ? toMongooseId(msg.id) : new Types.ObjectId(),
            content: msg.content,
            role: msg.role,
            timestamp: msg.timestamp,
        })),
        identity_id: conversationDTO.identity_id,
        conversation_type: conversationDTO.conversation_type,
        created_at: conversationDTO.created_at,
        updated_at: conversationDTO.updated_at,
    });
};

export const ChatConversationModel = createModel<ChatConversationDocument>('ChatConversation', chatConversationSchema); 