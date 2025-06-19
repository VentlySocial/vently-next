import mongoose, { Schema, Document } from 'mongoose';
import { createModel } from './index';
import { Location } from './location';
import { CommunityDTO, CommunityStatusDTO } from '@/dal/dto/community-dto';

export enum DomainType {
    UNKNOWN = 'unknown',
    SUBDOMAIN = 'subdomain',
    TOP_LEVEL_DOMAIN = 'top_level_domain',
}

export enum CommunityStatus {
    UNKNOWN = 'unknown',
    ACTIVE = 'active',
    PENDING = 'pending',
    INACTIVE = 'inactive',
}

export interface CommunityDocument extends Document {
    name: string;
    image_url: string | null;
    //TODO: add back after MVP
    // arr_range: string;
    // size: number;
    owner: mongoose.Types.ObjectId;
    //TODO: add back after MVP
    // category: string;
    location: Location;
    //Date created in milliseconds since epoch, since it is for record keeping
    date_created: number;
    admins: mongoose.Types.ObjectId[];
    status: CommunityStatus;
}

const communitySchema = new Schema<CommunityDocument>({
    name: {
        type: String,
        required: true,
        minlength: 1,
        maxlength: 50,
    },
    image_url: {
        type: String,
        required: false,
        default: null,
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Host',
    },
    location: {
        address: {
            type: String,
            required: true,
        },
        city: {
            type: String,
            required: true,
        },
        state: {
            type: String,
            required: true,
        },
        zip_code: {
            type: String,
            required: true,
        },
        coordinates: {
            latitude: {
                type: Number,
                required: true,
            },
            longitude: {
                type: Number,
                required: true,
            },
        },
    },
    date_created: {
        type: Number,
        required: true,
        default: () => Date.now(),
    },
    admins: {
        type: [mongoose.Schema.Types.ObjectId],
        required: true,
        ref: 'Host',
    },
    status: {
        type: String,
        required: true,
        enum: CommunityStatus,
        default: CommunityStatus.UNKNOWN,
    },
}, { timestamps: true });

// Add text index for name field
communitySchema.index({ name: 'text' });

//We might want to add index for owner in the future
// communitySchema.index({ owner: 1 });

//Potentially add index for location
// db.restaurants.createIndex({ location: "2dsphere" })
// db.neighborhoods.createIndex({ geometry: "2dsphere" })

export const CommunityDocumentToDTO = (community: CommunityDocument): CommunityDTO => {
    return {
        id: community.id,
        name: community.name,
        image_url: community.image_url,
        owner: community.owner.toString(),
        location: community.location,
        date_created: community.date_created,
        admins: community.admins.map((admin) => admin.toString()),
        status: community.status as unknown as CommunityStatusDTO,
    }
}

export const Community = createModel<CommunityDocument, mongoose.Model<CommunityDocument>>('Community', communitySchema);