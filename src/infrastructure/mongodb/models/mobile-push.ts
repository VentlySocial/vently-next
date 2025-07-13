import { Schema, Types, Model, HydratedDocument, Document } from 'mongoose';
import { createModel } from './index';
import { MobilePushToken, MobilePlatform } from '@/dal/dto/mobile-push.dto';

export interface MobilePushTokenDocument extends Document {
  _id: Types.ObjectId;
  user_id: Types.ObjectId;
  platform: MobilePlatform;
  token: string;
  is_active: boolean;
}

type MobilePushTokenModelType = Model<MobilePushTokenDocument>;

const mobilePushTokenSchema = new Schema<MobilePushTokenDocument, MobilePushTokenModelType>({
  user_id: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
  platform: { type: String, required: true, enum: Object.values(MobilePlatform) },
  token: { type: String, required: true, trim: true },
  is_active: { type: Boolean, required: true, default: true },
}, { timestamps: true });

// Indexes for better query performance
mobilePushTokenSchema.index({ user_id: 1 });
mobilePushTokenSchema.index({ platform: 1 });
mobilePushTokenSchema.index({ token: 1 }, { unique: true });
mobilePushTokenSchema.index({ is_active: 1 });

export const MobilePushTokenDocumentToDTO = (token: MobilePushTokenDocument): MobilePushToken => {
  return {
    id: token._id.toString(),
    user_id: token.user_id.toString(),
    platform: token.platform,
    token: token.token,
    is_active: token.is_active,
  };
};

export const MobilePushTokenDTOToMobilePushTokenDocument = (tokenDTO: MobilePushToken): HydratedDocument<MobilePushTokenDocument> => {
  const token = new MobilePushTokenModel({
    _id: tokenDTO.id ? new Types.ObjectId(tokenDTO.id) : new Types.ObjectId(),
    user_id: new Types.ObjectId(tokenDTO.user_id),
    platform: tokenDTO.platform,
    token: tokenDTO.token,
    is_active: tokenDTO.is_active,
  });

  return token;
};

export const MobilePushTokenModel = createModel<MobilePushTokenDocument>('MobilePushToken', mobilePushTokenSchema); 