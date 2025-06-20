import mongoose, { Schema, Document } from 'mongoose';
import { createModel } from './index';
import {
    AttendeeDTO,
    AttendeeStatus,
    MobilePushToken,
    AttendeeOrganizationRelationship,
    MobilePlatforms,
} from '@/dal/dto/attendee.dto';

export interface AttendeeDocument extends Document {
    phone_number: string;
    first_name: string;
    last_name?: string;
    email?: string;
    instagram_handle?: string;
    photo_id?: string;
    organization_relationships?: AttendeeOrganizationRelationship[];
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

const eventTransactionSchema = new Schema({
    event_id: { type: String, required: true },
    transaction_id: { type: String, required: true },
    transaction_date: { type: Date, required: true },
}, { _id: false });

const attendeeOrganizationRelationshipSchema = new Schema<AttendeeOrganizationRelationship>({
    organization_id: {
        type: String,
        required: true
    },
    event_transactions: {
        type: [eventTransactionSchema],
        required: false
    },
    first_activity_date: {
        type: Date,
        required: false
    },
    sms_opt_in: {
        type: Boolean,
        required: true
    },
    email_opt_in: {
        type: Boolean,
        required: true
    },
    push_opt_in: {
        type: Boolean,
        required: true
    },
}, { _id: false });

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

export const AttendeeDocumentToDTO = (attendee: AttendeeDocument): AttendeeDTO => {
    return {
        id: attendee.id,
        phone_number: attendee.phone_number,
        first_name: attendee.first_name,
        last_name: attendee.last_name,
        email: attendee.email,
        instagram_handle: attendee.instagram_handle,
        photo_id: attendee.photo_id,
        organization_relationships: attendee.organization_relationships,
        mobile_push_tokens: attendee.mobile_push_tokens,
        status: attendee.status,
        date_created: attendee.date_created,
        last_active: attendee.last_active,
    }
}

//Create and export the model
export const Attendee = createModel<AttendeeDocument, mongoose.Model<AttendeeDocument>>('Attendee', attendeeSchema);
