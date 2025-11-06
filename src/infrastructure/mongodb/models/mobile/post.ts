import { Schema, Types, Model, Document, HydratedDocument } from 'mongoose';
import { createModel } from '.././index';
import { toMongooseId } from '../../utils/mongooseId';
import { PhysicalLocationDocument, PhysicalLocationSchema } from '../physical-location';
import { MobilePostDTO } from '@/dal/dto/mobile-post.dto';

export interface PostDocument extends Document {
    _id: Types.ObjectId;
    creator_id: Types.ObjectId;
    text: string;
    city_id?: string;
    image_id?: string;
    location?: PhysicalLocationDocument;
    upvotes: number;
    comments: PostDocument[];
    deleted: boolean;
    reports: number;
    created_at: Date;
}

type PostModelType = Model<PostDocument>;

const mobilePostSchema = new Schema<PostDocument, PostModelType>({
    _id: { type: Schema.Types.ObjectId, required: true, default: () => new Types.ObjectId() },
    creator_id: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
    text: { type: String, required: true, trim: true },
    city_id: { type: String, required: false },
    image_id: { type: String, required: false },
    location: { type: PhysicalLocationSchema, required: false },
    upvotes: { type: Number, required: true, default: 0 },
    deleted: { type: Boolean, required: true, default: false },
    reports: { type: Number, required: true, default: 0 },
    created_at: { type: Date, required: true, default: Date.now },
}, { timestamps: false });

// Recursive comments use the same schema shape
mobilePostSchema.add({
    comments: { type: [mobilePostSchema], required: true, default: [] },
});

export const MobilePostDocumentToDTO = (doc: PostDocument): MobilePostDTO => ({
  id: doc._id.toString(),
  creator_id: doc.creator_id.toString(),
  text: doc.text,
  city_id: doc.city_id ?? undefined,
  image_id: doc.image_id ?? undefined,
  location: doc.location ? {
    name: doc.location.name ?? undefined,
    address: doc.location.address ?? undefined,
    city: doc.location.city ?? undefined,
    state: doc.location.state ?? undefined,
    zip_code: doc.location.zip_code ?? undefined,
    coordinates: doc.location.coordinates,
  } : undefined,
  upvotes: doc.upvotes,
  _comments: doc.comments?.map((comment) => MobilePostDocumentToDTO(comment)),
  deleted: doc.deleted,
  reports: doc.reports,
  created_at: doc.created_at,
});

export const MobilePostDTOToDocument = (dto: MobilePostDTO): HydratedDocument<PostDocument> => {
  return new MobilePostModel({
    _id: dto.id ? toMongooseId(dto.id) : undefined,
    creator_id: toMongooseId(dto.creator_id),
    text: dto.text,
    city_id: dto.city_id ?? undefined,
    image_id: dto.image_id ?? undefined,
    location: dto.location ? {
      name: dto.location.name ?? undefined,
      address: dto.location.address ?? undefined,
      city: dto.location.city ?? undefined,
      state: dto.location.state ?? undefined,
      zip_code: dto.location.zip_code ?? undefined,
      coordinates: dto.location.coordinates,
    } : undefined,
    upvotes: dto.upvotes,
    comments: (dto._comments ?? []).map((comment) => MobilePostDTOToDocument(comment)),
    deleted: dto.deleted,
    reports: dto.reports,
    created_at: dto.created_at,
  });
};

export const MobilePostModel = createModel<PostDocument>('MobilePost', mobilePostSchema);