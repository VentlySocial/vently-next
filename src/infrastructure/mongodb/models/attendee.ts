import { Schema, Document, Types, Model, HydratedDocument } from 'mongoose';
import { createModel } from './index';
import {
    AttendeeDTO,
    AttendeeStatus,
} from '@/dal/dto/attendee.dto';
import { toMongooseId } from '../utils/mongooseId';

// --- Types based on Documents --


export interface AttendeeDocument extends Document {
    _id: Types.ObjectId;
    user_id?: Types.ObjectId;
    organization_id: Types.ObjectId;
    sms_opt_in: boolean;
    email_opt_in: boolean;
    push_opt_in: boolean;
    status: AttendeeStatus;
}


const attendeeSchema = new Schema<AttendeeDocument, AttendeeModelType>(
    {
        _id: {
            type: Schema.Types.ObjectId,
            required: true,
            default: () => new Types.ObjectId(),
        },
        user_id: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: false,
        },
       
        status: {
            type: String,
            required: true,
            enum: Object.values(AttendeeStatus),
            default: AttendeeStatus.UNKNOWN,
        },
        organization_id: {
            type: Schema.Types.ObjectId,
            ref: 'Organization',
            required: true,
        },
        sms_opt_in: {
            type: Boolean,
            required: true,
            default: false,
        },
        email_opt_in: {
            type: Boolean,
            required: true,
            default: false,
        },
        push_opt_in: {
            type: Boolean,
            required: true,
            default: false,
        },
       
    },
    {
        timestamps: true,
    }
);

// --- DTO Conversion ---

export const AttendeeDocumentToDTO = (attendee: AttendeeDocument): AttendeeDTO => ({
    id: attendee._id?.toString() ?? '',
    user_id: attendee.user_id?.toString(),
    organization_id: attendee.organization_id.toString(),
    sms_opt_in: attendee.sms_opt_in,
    email_opt_in: attendee.email_opt_in,
    push_opt_in: attendee.push_opt_in,
    status: attendee.status ?? AttendeeStatus.UNKNOWN,
});

type AttendeeModelType = Model<AttendeeDocument>;

export const AttendeeDTOToAttendeeDocument = (
    dto: Partial<AttendeeDTO>
): HydratedDocument<AttendeeDocument> => {
    const doc = new AttendeeModel({
        _id: dto.id ? toMongooseId(dto.id) : undefined,
        user_id: dto.user_id ? toMongooseId(dto.user_id) : undefined,
        organization_id: toMongooseId(dto.organization_id),
        sms_opt_in: dto.sms_opt_in ?? false,
        email_opt_in: dto.email_opt_in ?? false,
        push_opt_in: dto.push_opt_in ?? false,
        status: dto.status
    });
    return doc;
};

// --- Model ---

export const AttendeeModel = createModel<AttendeeDocument>('Attendee', attendeeSchema);