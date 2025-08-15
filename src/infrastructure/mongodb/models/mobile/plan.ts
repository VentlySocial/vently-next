import { Schema, Types, Model, Document, HydratedDocument } from 'mongoose';
import { createModel } from '.././index';
import { toMongooseId } from '../../utils/mongooseId';
import { MobilePlanDTO } from '@/dal/dto/mobile-plan.dto';
import {
  MobileApprovalType,
  MobilePlanDateTimeType,
  MobilePlanStatus,
} from '@/dal/dto/mobile-common.dto';
import { PhysicalLocationDocument, PhysicalLocationSchema } from '../physical-location';

export interface MobilePlanDateTime {
    type: MobilePlanDateTimeType;
    start_date: Date;
}

export interface MobilePlanDocument extends Document {
  _id: Types.ObjectId;
  creator_id: Types.ObjectId;
  activity_description: string;
  when: MobilePlanDateTime;
  location: PhysicalLocationDocument;
  groups: Types.ObjectId[];
  approval_type: MobileApprovalType;
  event_id?: Types.ObjectId;
  status: MobilePlanStatus;
  participants: Types.ObjectId[];
}

type MobilePlanModelType = Model<MobilePlanDocument>;

const planDateTimeSchema = new Schema<MobilePlanDateTime>({
  type: { type: String, required: true, enum: Object.values(MobilePlanDateTimeType) },
  start_date: { type: Date, required: true },
});

const mobilePlanSchema = new Schema<MobilePlanDocument, MobilePlanModelType>({
  _id: { type: Schema.Types.ObjectId, required: true, default: () => new Types.ObjectId() },
  creator_id: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
  activity_description: { type: String, required: true, trim: true },
  when: { type: planDateTimeSchema, required: true },
  location: { type: PhysicalLocationSchema, required: true },
  groups: [{ type: Schema.Types.ObjectId, required: true, ref: 'MobileGroup' }],
  approval_type: { type: String, required: true, enum: Object.values(MobileApprovalType) },
  event_id: { type: Schema.Types.ObjectId, required: false, ref: 'Event' },
  status: { type: String, required: true, enum: Object.values(MobilePlanStatus), default: MobilePlanStatus.ACTIVE },
  participants: { type: [Schema.Types.ObjectId], required: false, default: [], ref: 'User' },
}, { timestamps: true });

export const MobilePlanDocumentToDTO = (doc: MobilePlanDocument): MobilePlanDTO => ({
  id: doc._id.toString(),
  creator_id: doc.creator_id.toString(),
  activity_description: doc.activity_description,
  when: {
    type: doc.when.type,
    start_date: doc.when.start_date,
  },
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
});

export const MobilePlanDTOToDocument = (dto: MobilePlanDTO): HydratedDocument<MobilePlanDocument> => {
  return new MobilePlanModel({
    _id: dto.id ? toMongooseId(dto.id) : undefined,
    creator_id: toMongooseId(dto.creator_id),
    activity_description: dto.activity_description,
    when: {
      type: dto.when.type,
      start_date: dto.when.start_date,
    },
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
  });
};

export const MobilePlanModel = createModel<MobilePlanDocument>('MobilePlan', mobilePlanSchema);

