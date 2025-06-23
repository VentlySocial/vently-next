import mongoose, { Schema, Document, Types } from 'mongoose';
import { createModel } from './index';
import { 
    AttendeeDTO, 
    AttendeeStatus,
    MobilePushToken,
    MobilePlatforms
} from '@/dal/dto/attendee.dto';
import { toMongooseId } from '../utils/mongooseId';

export interface AttendeeEventTransactionDocument {
    event_id: Types.ObjectId;
    transaction_id: string;
    transaction_date: Date;
}

export interface AttendeeOrganizationRelationshipDocument {
    organization_id: Types.ObjectId;
    event_transactions?: AttendeeEventTransactionDocument[];
    first_activity_date?: Date;
    sms_opt_in: boolean;
    email_opt_in: boolean;
    push_opt_in: boolean;
}

export interface AttendeeDocument extends Document {
    phone_number: string;
    first_name: string;
    last_name?: string;
    email?: string;
    instagram_handle?: string;
    photo_id?: string;
    organization_relationships?: AttendeeOrganizationRelationshipDocument[];
    mobile_push_tokens?: MobilePushToken[];
    status: AttendeeStatus;
    date_created: Date;
    last_active: Date;
}

const mobilePushTokenSchema = new Schema<MobilePushToken>({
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
}, { _id: false });

const eventTransactionSchema = new Schema<AttendeeEventTransactionDocument>({
    event_id: { 
        type: Schema.Types.ObjectId,
        ref: 'Event',
        required: true,
        index: true
    },
    transaction_id: { 
        type: String, 
        required: true,
        index: true 
    },
    transaction_date: { 
        type: Date, 
        required: true 
    }
}, { 
    _id: false,
    timestamps: true 
});

const attendeeOrganizationRelationshipSchema = new Schema<AttendeeOrganizationRelationshipDocument>({
    organization_id: {
        type: Schema.Types.ObjectId,
        ref: 'Organization',
        required: true,
        index: true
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
    _id: false,
    timestamps: true 
});

const attendeeSchema = new Schema<AttendeeDocument>({
    phone_number: {
        type: String,
        required: true,
        unique: true,
    },
    first_name: {
        type: String,
        required: true,
        minlength: 1,
        maxlength: 20,
    },
    last_name: {
        type: String,
        required: false,
        minlength: 1,
        maxlength: 20,
    },
    email: {
        type: String,
        required: false
    },
    instagram_handle: {
        type: String,
        required: false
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

attendeeSchema.index({
    'organization_relationships.organization_id': 1
});

// Set date_created only on new documents
attendeeSchema.pre('save', function (next) {
    if (this.isNew) {
        this.date_created = new Date();
        this.last_active = new Date();
    }
    next();
});

export const AttendeeDocumentToDTO = (attendee: Partial<AttendeeDocument>): AttendeeDTO => {
    return {
        id: attendee._id?.toString() ?? '',
        phone_number: attendee.phone_number ?? '',
        first_name: attendee.first_name ?? '',
        last_name: attendee.last_name ?? '',
        email: attendee.email ?? '',
        instagram_handle: attendee.instagram_handle,
        photo_id: attendee.photo_id,
        organization_relationships: attendee.organization_relationships?.map(rel => ({
            organization_id: rel.organization_id.toString(),
            sms_opt_in: rel.sms_opt_in,
            email_opt_in: rel.email_opt_in,
            push_opt_in: rel.push_opt_in,
            first_activity_date: rel.first_activity_date,
            event_transactions: rel.event_transactions?.map(tx => ({
                event_id: tx.event_id.toString(),
                transaction_id: tx.transaction_id,
                transaction_date: tx.transaction_date
            }))
        })),
        mobile_push_tokens: attendee.mobile_push_tokens,
        status: attendee.status ?? AttendeeStatus.UNKNOWN,
        date_created: attendee.date_created ?? new Date(),
        last_active: attendee.last_active ?? new Date(),
    };
};

type PartialAttendeeDocument = Partial<Omit<AttendeeDocument, keyof Document>> & {
    _id?: Types.ObjectId;
    phone_number?: string;
    first_name?: string;
    last_name?: string;
    email?: string;
    instagram_handle?: string;
    photo_id?: string;
    organization_relationships?: AttendeeOrganizationRelationshipDocument[];
    mobile_push_tokens?: MobilePushToken[];
    status?: AttendeeStatus;
    date_created?: Date;
    last_active?: Date;
};

export const AttendeeDTOToAttendeeDocument = (dto: Partial<AttendeeDTO>): Partial<AttendeeDocument> => {
    const doc: PartialAttendeeDocument = {};
    
    if (dto.id !== undefined) {
        doc._id = toMongooseId(dto.id);
    }
    
    if (dto.phone_number !== undefined) {
        doc.phone_number = dto.phone_number;
    }
    
    if (dto.first_name !== undefined) {
        doc.first_name = dto.first_name;
    }
    
    if (dto.last_name !== undefined) {
        doc.last_name = dto.last_name;
    }
    
    if (dto.email !== undefined) {
        doc.email = dto.email;
    }
    
    if (dto.instagram_handle !== undefined) {
        doc.instagram_handle = dto.instagram_handle;
    }
    
    if (dto.photo_id !== undefined) {
        doc.photo_id = dto.photo_id;
    }
    
    if (dto.organization_relationships !== undefined) {
        doc.organization_relationships = dto.organization_relationships.map(rel => ({
            organization_id: toMongooseId(rel.organization_id),
            sms_opt_in: rel.sms_opt_in ?? false,
            email_opt_in: rel.email_opt_in ?? false,
            push_opt_in: rel.push_opt_in ?? false,
            first_activity_date: rel.first_activity_date,
            event_transactions: rel.event_transactions?.map(tx => ({
                event_id: toMongooseId(tx.event_id),
                transaction_id: tx.transaction_id,
                transaction_date: tx.transaction_date
            }))
        }));
    }
    
    if (dto.mobile_push_tokens !== undefined) {
        doc.mobile_push_tokens = dto.mobile_push_tokens;
    }
    
    if (dto.status !== undefined) {
        doc.status = dto.status;
    }
    
    if (dto.date_created !== undefined) {
        doc.date_created = dto.date_created;
    }
    
    if (dto.last_active !== undefined) {
        doc.last_active = dto.last_active;
    }
    
    return doc;
};

//Create and export the model
export const Attendee = createModel<AttendeeDocument, mongoose.Model<AttendeeDocument>>('Attendee', attendeeSchema);
