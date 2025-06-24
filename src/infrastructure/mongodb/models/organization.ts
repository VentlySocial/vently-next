import mongoose, { Schema, Document } from 'mongoose';
import { createModel, toMongooseId } from './index';
import { OrganizationDTO, OrganizationStatus, StripeIntegrationStatus } from '@/dal/dto/organization.dto';
import { PhysicalLocation } from '@/dal/dto/physical-location.dto';

export interface StripeIntegrationSettingsDocument {
    status: StripeIntegrationStatus;
    stripe_account_id: string;
}

export interface OrganizationDocument extends Document {
    name: string;
    logo_url?: string;
    created_by_id?: mongoose.Types.ObjectId;
    primary_location?: PhysicalLocation;
    date_created: Date;
    status: OrganizationStatus;
    stripe_integration_settings?: StripeIntegrationSettingsDocument;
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
        required: false,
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
        type: Date,
        required: true,
        default: () => new Date(),
    },
    status: {
        type: String,
        required: true,
        enum: Object.values(OrganizationStatus),
        default: OrganizationStatus.UNKNOWN,
    },
    stripe_integration_settings: {
        status: {
            type: String,
            required: true,
            enum: Object.values(StripeIntegrationStatus),
            default: StripeIntegrationStatus.UNKNOWN,
        },
        stripe_account_id: {
            type: String,
            required: true,
        },
    },
}, { timestamps: true });

export const OrganizationDocumentToDTO = (organization: OrganizationDocument): OrganizationDTO => {
    return {
        id: organization.id,
        name: organization.name,
        logo_url: organization.logo_url ?? undefined,
        created_by_id: organization.created_by_id?.toString(),
        primary_location: organization.primary_location,
        date_created: new Date(organization.date_created),
        status: organization.status,
        stripe_integration_settings: organization.stripe_integration_settings ? {
            status: organization.stripe_integration_settings.status,
            stripe_account_id: organization.stripe_integration_settings.stripe_account_id,
        } : undefined,
    }
}

export const OrganizationDTOToOrganizationDocument = (organizationDTO: Partial<OrganizationDTO>): Partial<OrganizationDocument> => {
    return  new Organization({
        _id: organizationDTO.id ? toMongooseId(organizationDTO.id) : undefined,
        name: organizationDTO.name,
        logo_url: organizationDTO.logo_url ?? undefined,
        created_by_id: organizationDTO.created_by_id ? toMongooseId(organizationDTO.created_by_id) : undefined,
        primary_location: organizationDTO.primary_location,
        date_created: organizationDTO.date_created,
        status: organizationDTO.status,
        stripe_integration_settings: organizationDTO.stripe_integration_settings ? {
            status: organizationDTO.stripe_integration_settings.status,
            stripe_account_id: organizationDTO.stripe_integration_settings.stripe_account_id,
        } : undefined,
    });
}

export const Organization = createModel<OrganizationDocument, mongoose.Model<OrganizationDocument>>('Organization', organizationSchema);