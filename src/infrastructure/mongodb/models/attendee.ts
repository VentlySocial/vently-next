import { Schema, Document, Types, Model, HydratedDocument } from 'mongoose';
import { createModel } from './index';

import { 
    AttendeeDTO, 
    AttendeeStatus,
    MobilePlatforms
} from '@/dal/dto/attendee.dto';
import { toMongooseId } from '../utils/mongooseId';

export interface AttendeeEventTransactionDocument {
    _id: Types.ObjectId;
    event_id: Types.ObjectId;
    transaction_id: string;
    transaction_date: Date;
}

export interface AttendeeOrganizationRelationshipDocument {
    _id: Types.ObjectId;
    organization_id: Types.ObjectId;
    event_transactions?: AttendeeEventTransactionDocument[];
    first_activity_date?: Date;
    sms_opt_in: boolean;
    email_opt_in: boolean;
    push_opt_in: boolean;
}

export interface AttendeeMobilePushTokenDocument {
    _id: Types.ObjectId;
    platform: MobilePlatforms;
    token: string;
    date_created: Date;
    is_active: boolean;
}

export interface AttendeeDocument extends Document {
    _id: Types.ObjectId;
    phone_number: string;
    first_name: string;
    last_name?: string;
    email?: string;
    instagram_handle?: string;
    photo_id?: string;
    organization_relationships?: AttendeeOrganizationRelationshipDocument[];
    mobile_push_tokens?: AttendeeMobilePushTokenDocument[];
    status: AttendeeStatus;
    date_created: Date;
    last_active: Date;
}

const mobilePushTokenSchema = new Schema<AttendeeMobilePushTokenDocument>({
    _id: {
        type: Schema.Types.ObjectId,
        required: true,
        default: () => new Types.ObjectId(),
    },
    platform: {
        type: String,
        enum: Object.values(MobilePlatforms),
        required: true
    },
    token: {
        type: String,
        required: true
    },
    date_created: {
        type: Date,
        required: true,
        default: Date.now,
    },
    is_active: {
        type: Boolean,
        required: true,
        default: true
    },
});

const eventTransactionSchema = new Schema<AttendeeEventTransactionDocument>({
    _id: {
        type: Schema.Types.ObjectId,
        required: true,
        default: () => new Types.ObjectId(),
    },
    event_id: { 
        type: Schema.Types.ObjectId,
        ref: 'Event',
        required: true,
    },
    transaction_id: { 
        type: String, 
        required: true,
    },
    transaction_date: { 
        type: Date, 
        required: true ,
        default: Date.now,
    }
}, { 
    timestamps: true 
});

const attendeeOrganizationRelationshipSchema = new Schema<AttendeeOrganizationRelationshipDocument>({
    _id: {
        type: Schema.Types.ObjectId,
        required: true,
        default: () => new Types.ObjectId(),
    },
    organization_id: {
        type: Schema.Types.ObjectId,
        ref: 'Organization',
        required: true,
    },
    event_transactions: {
        type: [eventTransactionSchema],
        required: false,
        default: []
    },
    first_activity_date: {
        type: Date,
        required: false
    },
    sms_opt_in: {
        type: Boolean,
        required: true,
        default: false
    },
    email_opt_in: {
        type: Boolean,
        required: true,
        default: false
    },
    push_opt_in: {
        type: Boolean,
        required: true,
        default: false
    }
}, { 
    timestamps: true 
});

const attendeeSchema = new Schema<AttendeeDocument, AttendeeModelType>({
    _id: {
        type: Schema.Types.ObjectId,
        required: true,
        default: () => new Types.ObjectId(),
    },
    phone_number: {
        type: String,
        required: true,
        trim: true,
    },
    first_name: {
        type: String,
        required: true,
        minlength: 1,
        maxlength: 20,
        trim: true,
    },
    last_name: {
        type: String,
        required: false,
        minlength: 1,
        maxlength: 20,
        trim: true,
    },
    email: {
        type: String,
        required: false,
        trim: true,
    },
    instagram_handle: {
        type: String,
        required: false,
        trim: true,
    },
    photo_id: {
        type: String,
        required: false
    },
    organization_relationships: {
        type: [attendeeOrganizationRelationshipSchema],
        required: false
    },
    mobile_push_tokens: {
        type: [mobilePushTokenSchema],
        required: false
    },
    status: {
        type: String,
        required: true,
        enum: Object.values(AttendeeStatus),
        default: AttendeeStatus.UNKNOWN,
    },
    date_created: {
        type: Date,
        required: true,
        default: Date.now
    },
    last_active: {
        type: Date,
        required: true,
        default: Date.now
    },
}, {
    timestamps: true,
});

// Database indexes for performance optimization
// Unique sparse index on phone_number for fast lookups and uniqueness
attendeeSchema.index({ phone_number: 1 }, { unique: true, sparse: true });

// Compound index for organization relationship queries
attendeeSchema.index({ 'organization_relationships.organization_id': 1 });

// Index for push token queries by platform and active status
attendeeSchema.index({ 'mobile_push_tokens.platform': 1, 'mobile_push_tokens.is_active': 1 });

// Compound index for opt-in preferences queries
attendeeSchema.index({ 
    'organization_relationships.sms_opt_in': 1, 
    'organization_relationships.email_opt_in': 1, 
    'organization_relationships.push_opt_in': 1 
});

// Set date_created only on new documents
attendeeSchema.pre('save', function (next) {
    if (this.isNew) {
        this.date_created = new Date();
        this.last_active = new Date();
    }
    next();
});

export const AttendeeDocumentToDTO = (attendee: AttendeeDocument): AttendeeDTO => {
    return {
        id: attendee._id?.toString() ?? '',
        phone_number: attendee.phone_number ?? '',
        first_name: attendee.first_name ?? '',
        last_name: attendee.last_name ?? '',
        email: attendee.email ?? '',
        instagram_handle: attendee.instagram_handle,
        photo_id: attendee.photo_id,
        organization_relationships: attendee.organization_relationships?.map(rel => ({
            id: rel._id?.toString() ?? '',
            organization_id: rel.organization_id.toString(),
            sms_opt_in: rel.sms_opt_in,
            email_opt_in: rel.email_opt_in,
            push_opt_in: rel.push_opt_in,
            first_activity_date: rel.first_activity_date,
            event_transactions: rel.event_transactions?.map(tx => ({
                id: tx._id?.toString() ?? '',
                event_id: tx.event_id.toString(),
                transaction_id: tx.transaction_id,
                transaction_date: tx.transaction_date
            }))
        })),
        mobile_push_tokens: attendee.mobile_push_tokens?.map(token => ({
            id: token._id?.toString() ?? '',
            platform: token.platform,
            token: token.token,
            date_created: token.date_created,
            is_active: token.is_active
        })),
        status: attendee.status ?? AttendeeStatus.UNKNOWN,
        date_created: attendee.date_created ?? new Date(),
        last_active: attendee.last_active ?? new Date(),
    };
};

type AttendeeModelType = Model<AttendeeDocument>;

export const AttendeeDTOToAttendeeDocument = (dto: Partial<AttendeeDTO>): HydratedDocument<AttendeeDocument> => {
    const doc = new AttendeeModel({
        _id: dto.id ? toMongooseId(dto.id) : undefined,
        phone_number: dto.phone_number,
        first_name: dto.first_name,
        last_name: dto.last_name,
        email: dto.email,
        instagram_handle: dto.instagram_handle,
        photo_id: dto.photo_id,
        organization_relationships: dto.organization_relationships?.map(rel => ({
            _id: rel.id ? toMongooseId(rel.id) : undefined,
            organization_id: toMongooseId(rel.organization_id),
            sms_opt_in: rel.sms_opt_in ?? false,
            email_opt_in: rel.email_opt_in ?? false,
            push_opt_in: rel.push_opt_in ?? false,
            first_activity_date: rel.first_activity_date,
            event_transactions: rel.event_transactions?.map(tx => ({
                _id: tx.id ? toMongooseId(tx.id) : undefined,
                event_id: toMongooseId(tx.event_id),
                transaction_id: tx.transaction_id,
                transaction_date: tx.transaction_date
            }))
        })),
        mobile_push_tokens: dto.mobile_push_tokens?.map(token => ({
            _id: token.id ? toMongooseId(token.id) : undefined,
            platform: token.platform,
            token: token.token,
            date_created: token.date_created,
            is_active: token.is_active
        })),
        status: dto.status,
        date_created: dto.date_created,
        last_active: dto.last_active,
    });
    return doc;
};

//Create and export the model

export const AttendeeModel = createModel<AttendeeDocument>('Attendee', attendeeSchema);