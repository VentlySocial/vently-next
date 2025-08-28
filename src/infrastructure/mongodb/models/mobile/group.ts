import { Schema, Types, Model, Document, HydratedDocument } from 'mongoose';
import { createModel } from '.././index';
import { toMongooseId } from '../../utils/mongooseId';
import { MobileGroupDTO, MobileGroupMemberDTO } from '@/dal/dto/mobile-group.dto';
import { MobileGroupMemberRole, MobileGroupType } from '@/dal/dto/mobile-common.dto';

export interface MobileGroupMemberDocument {
  _id: Types.ObjectId;
  user_id: Types.ObjectId;
  role: MobileGroupMemberRole;
  joined_at: Date;
  last_active: Date;
}

export interface MobileGroupDocument extends Document {
  _id: Types.ObjectId;
  name: string;
  group_type: MobileGroupType;
  creator_id: Types.ObjectId;
  members: MobileGroupMemberDocument[];
  allow_members_to_invite_others: boolean;
  allow_members_to_create_plans: boolean;
  invite_code: string;
}

type MobileGroupModelType = Model<MobileGroupDocument>;

const memberSchema = new Schema<MobileGroupMemberDocument>({
  _id: { type: Schema.Types.ObjectId, required: true, default: () => new Types.ObjectId() },
  user_id: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
  role: { type: String, required: true, enum: Object.values(MobileGroupMemberRole) },
  joined_at: { type: Date, required: true },
  last_active: { type: Date, required: true },
});

const mobileGroupSchema = new Schema<MobileGroupDocument, MobileGroupModelType>({
  _id: { type: Schema.Types.ObjectId, required: true, default: () => new Types.ObjectId() },
  name: { type: String, required: true, trim: true },
  group_type: { type: String, required: true, enum: Object.values(MobileGroupType) },
  allow_members_to_invite_others: { type: Boolean, required: true, default: false },
  allow_members_to_create_plans: { type: Boolean, required: true, default: false },
  creator_id: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
  members: { type: [memberSchema], required: false, default: [] },
  invite_code: { type: String, required: true, default: () => Math.random().toString(36).substring(2, 7) },
}, { timestamps: true });

export const MobileGroupDocumentToDTO = (doc: MobileGroupDocument): MobileGroupDTO => ({
  id: doc._id.toString(),
  name: doc.name,
  group_type: doc.group_type,
  allow_members_to_invite_others: doc.allow_members_to_invite_others,
  allow_members_to_create_plans: doc.allow_members_to_create_plans,
  creator_id: doc.creator_id.toString(),
  _members: (doc.members ?? []).map((m) => ({
    user_id: m.user_id.toString(),
    role: m.role,
    joined_at: m.joined_at,
    last_active: m.last_active,
  })),
  invite_code: doc.invite_code,
});

export const MobileGroupDTOToDocument = (dto: MobileGroupDTO): HydratedDocument<MobileGroupDocument> => {
  return new MobileGroupModel({
    _id: dto.id ? toMongooseId(dto.id) : undefined,
    name: dto.name,
    group_type: dto.group_type,
    allow_members_to_invite_others: dto.allow_members_to_invite_others,
    allow_members_to_create_plans: dto.allow_members_to_create_plans,
    creator_id: toMongooseId(dto.creator_id),
    members: (dto._members ?? []).map((m: MobileGroupMemberDTO) => ({
      _id: new Types.ObjectId(),
      user_id: toMongooseId(m.user_id),
      role: m.role,
      joined_at: m.joined_at,
      last_active: m.last_active,
    })),
    invite_code: dto.invite_code,
  });
};

export const MobileGroupModel = createModel<MobileGroupDocument>('MobileGroup', mobileGroupSchema);

