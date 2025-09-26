import { Schema, Types, Model, Document, HydratedDocument } from 'mongoose';
import { createModel } from '.././index';
import { toMongooseId } from '../../utils/mongooseId';
import { MobilePlanDTO } from '@/dal/dto/mobile-plan.dto';
import {
  MobileApprovalType,
  MobilePlanStatus,
} from '@/dal/dto/mobile-common.dto';
import { PhysicalLocationDocument, PhysicalLocationSchema } from '../physical-location';

export interface MobilePlanDocument extends Document {
  _id: Types.ObjectId;
  creator_id: Types.ObjectId;
  activity_description: string;
  start_date: Date;
  location: PhysicalLocationDocument;
  groups: Types.ObjectId[];
  approval_type: MobileApprovalType;
  event_id?: Types.ObjectId;
  status: MobilePlanStatus;
  participants: Types.ObjectId[];
  is_public: boolean
  emoji: string;
  description?: string;
}

type MobilePlanModelType = Model<MobilePlanDocument>;

const mobilePlanSchema = new Schema<MobilePlanDocument, MobilePlanModelType>({
  _id: { type: Schema.Types.ObjectId, required: true, default: () => new Types.ObjectId() },
  creator_id: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
  activity_description: { type: String, required: true, trim: true },
  start_date: { type: Date, required: true },
  location: { type: PhysicalLocationSchema, required: true },
  groups: [{ type: Schema.Types.ObjectId, required: true, ref: 'MobileGroup' }],
  approval_type: { type: String, required: true, enum: Object.values(MobileApprovalType) },
  event_id: { type: Schema.Types.ObjectId, required: false, ref: 'Event' },
  status: { type: String, required: true, enum: Object.values(MobilePlanStatus), default: MobilePlanStatus.ACTIVE },
  participants: { type: [Schema.Types.ObjectId], required: false, default: [], ref: 'User' },
  is_public: { type: Boolean, required: true, default: false },
  emoji: { type: String, required: true, default: '🎯' },
  description: { type: String, required: false, default: '' },
}, { timestamps: true });

export const MobilePlanDocumentToDTO = (doc: MobilePlanDocument): MobilePlanDTO => ({
  id: doc._id.toString(),
  creator_id: doc.creator_id.toString(),
  activity_description: doc.activity_description,
  start_date: doc.start_date,
  location: {
    name: doc.location.name ?? undefined,
    address: doc.location.address ?? undefined,
    city: doc.location.city ?? undefined,
    state: doc.location.state ?? undefined,
    zip_code: doc.location.zip_code ?? undefined,
    coordinates: doc.location.coordinates,
  },
  _groups: doc.groups.map((g) => g.toString()),
  approval_type: doc.approval_type,
  status: doc.status,
  _participants: doc.participants?.map((p) => p.toString()),
  is_public: doc.is_public,
  emoji: doc.emoji,
  description: doc.description ?? "",
});

export const MobilePlanDTOToDocument = (dto: MobilePlanDTO): HydratedDocument<MobilePlanDocument> => {
  return new MobilePlanModel({
    _id: dto.id ? toMongooseId(dto.id) : undefined,
    creator_id: toMongooseId(dto.creator_id),
    activity_description: dto.activity_description,
    start_date: dto.start_date,
    location: {
      name: dto.location.name ?? undefined,
      address: dto.location.address ?? undefined,
      city: dto.location.city ?? undefined,
      state: dto.location.state ?? undefined,
      zip_code: dto.location.zip_code ?? undefined,
      coordinates: dto.location.coordinates,
    },
    groups: dto._groups.map((g) => toMongooseId(g)),
    approval_type: dto.approval_type,
    status: dto.status ?? MobilePlanStatus.ACTIVE,
    participants: (dto._participants ?? []).map((p) => toMongooseId(p)),
    is_public: dto.is_public,
    emoji: dto.emoji,
    description: dto.description ?? "",
  });
};

export const MobilePlanModel = createModel<MobilePlanDocument>('MobilePlan', mobilePlanSchema);

