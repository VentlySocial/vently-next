import { Schema, Types, Model, Document, HydratedDocument } from 'mongoose';
import { createModel } from '.././index';
import { toMongooseId } from '../../utils/mongooseId';
import { MobileGroupDTO, MobileGroupMemberDTO } from '@/dal/dto/mobile-group.dto';
import { PhysicalLocationDocument, PhysicalLocationSchema } from '../physical-location';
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
  location?: PhysicalLocationDocument;
  members: MobileGroupMemberDocument[];
  allow_members_to_invite_others: boolean;
  allow_members_to_create_plans: boolean;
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
  location: { type: PhysicalLocationSchema, required: false, default: null },
  members: { type: [memberSchema], required: false, default: [] },
}, { timestamps: true });

export const MobileGroupDocumentToDTO = (doc: MobileGroupDocument): MobileGroupDTO => ({
  id: doc._id.toString(),
  name: doc.name,
  group_type: doc.group_type,
  allow_members_to_invite_others: doc.allow_members_to_invite_others,
  allow_members_to_create_plans: doc.allow_members_to_create_plans,
  creator_id: doc.creator_id.toString(),
  location: doc.location ? {
    name: doc.location.name ?? undefined,
    address: doc.location.address ?? undefined,
    city: doc.location.city ?? undefined, 
    state: doc.location.state ?? undefined,
    zip_code: doc.location.zip_code ?? undefined,
    coordinates: doc.location.coordinates,
  } : undefined,
  _members: (doc.members ?? []).map((m) => ({
    user_id: m.user_id.toString(),
    role: m.role,
    joined_at: m.joined_at,
    last_active: m.last_active,
  })),
});

export const MobileGroupDTOToDocument = (dto: MobileGroupDTO): HydratedDocument<MobileGroupDocument> => {
  return new MobileGroupModel({
    _id: dto.id ? toMongooseId(dto.id) : undefined,
    name: dto.name,
    group_type: dto.group_type,
    allow_members_to_invite_others: dto.allow_members_to_invite_others,
    allow_members_to_create_plans: dto.allow_members_to_create_plans,
    creator_id: toMongooseId(dto.creator_id),
    location: dto.location ? {
      name: dto.location.name ?? undefined,
      address: dto.location.address ?? undefined,
      city: dto.location.city ?? undefined,
      state: dto.location.state ?? undefined,
      zip_code: dto.location.zip_code ?? undefined,
      coordinates: dto.location.coordinates,
    } : undefined,
    members: (dto._members ?? []).map((m: MobileGroupMemberDTO) => ({
      _id: new Types.ObjectId(),
      user_id: toMongooseId(m.user_id),
      role: m.role,
      joined_at: m.joined_at,
      last_active: m.last_active,
    })),
  });
};

export const MobileGroupModel = createModel<MobileGroupDocument>('MobileGroup', mobileGroupSchema);

