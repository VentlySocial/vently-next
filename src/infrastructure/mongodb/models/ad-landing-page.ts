import { Schema, Types, Model, HydratedDocument, Document } from 'mongoose';
import { createModel, toMongooseId } from './index';
import { AdLandingPageDTO } from '@/dal/dto/ad-landing-page.dto';

export interface AdLandingPageDocument extends Document {
  _id: Types.ObjectId;
  keyword: string;
  path: string;
  title: string;
  description: string;
}

type AdLandingPageModelType = Model<AdLandingPageDocument>;

const adLandingPageSchema = new Schema<AdLandingPageDocument, AdLandingPageModelType>({
  _id: {
    type: Schema.Types.ObjectId,
    required: true,
    default: () => new Types.ObjectId(),
  },
  keyword: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  path: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
}, {
  timestamps: true,
});

adLandingPageSchema.index({ path: 1 }, { unique: true });

export const AdLandingPageDocumentToDTO = (doc: AdLandingPageDocument): AdLandingPageDTO => ({
  id: doc._id.toString(),
  keyword: doc.keyword,
  path: doc.path,
  title: doc.title,
  description: doc.description,
});

export const AdLandingPageDTOToAdLandingPageDocument = (dto: AdLandingPageDTO): HydratedDocument<AdLandingPageDocument> => {
  return new AdLandingPageModel({
    _id: dto.id ? toMongooseId(dto.id) : undefined,
    keyword: dto.keyword,
    path: dto.path,
    title: dto.title,
    description: dto.description,
  });
};

export const AdLandingPageModel = createModel<AdLandingPageDocument>('AdLandingPage', adLandingPageSchema); 