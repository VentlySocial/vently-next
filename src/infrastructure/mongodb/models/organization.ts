import mongoose, { Schema, Document } from 'mongoose';
import { createModel } from './index';
import { OrganizationDTO, OrganizationStatus } from '@/dal/dto/organization.dto';
import { PhysicalLocation } from '@/dal/dto/physical-location.dto';

export interface OrganizationDocument extends Document {
    name: string;
    logo_url: string | null;
    //TODO: add back after MVP
    // arr_range: string;
    // size: number;
    created_by_id: mongoose.Types.ObjectId;
    //TODO: add back after MVP
    // category: string;
    primary_location: PhysicalLocation;
    //Date created in milliseconds since epoch, since it is for record keeping
    date_created: number;
    owners: mongoose.Types.ObjectId[];
    status: OrganizationStatus;
}

const organizationSchema = new Schema<OrganizationDocument>({
    name: {
        type: String,
        required: true,
        minlength: 1,
        maxlength: 50,
    },
    logo_url: {
        type: String,
        required: false,
        default: null,
    },
    created_by_id: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    primary_location: {
        name: {
            type: String,
            required: false,
        },
        address: {
            type: String,
            required: false,
        },
        city: {
            type: String,
            required: false,
        },
        state: {
            type: String,
            required: false,
        },
        zip_code: {
            type: String,
            required: false,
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
    owners: {
        type: [mongoose.Schema.Types.ObjectId],
        required: true,
        ref: 'User',
    },
    status: {
        type: String,
        required: true,
        enum: Object.values(OrganizationStatus),
        default: OrganizationStatus.UNKNOWN,
    },
}, { timestamps: true });


export const OrganizationDocumentToDTO = (organization: OrganizationDocument): OrganizationDTO => {
    return {
        id: organization.id,
        name: organization.name,
        logo_url: organization.logo_url ?? undefined,
        created_by_id: organization.created_by_id.toString(),
        primary_location: organization.primary_location,
        date_created: new Date(organization.date_created),
        owners: organization.owners.map((admin) => admin.toString()),
        status: organization.status,
    }
}

export const Organization = createModel<OrganizationDocument, mongoose.Model<OrganizationDocument>>('Organization', organizationSchema);