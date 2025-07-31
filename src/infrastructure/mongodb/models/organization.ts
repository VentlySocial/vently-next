import { Schema, Types, Model, HydratedDocument, Document } from 'mongoose';
import { createModel, toMongooseId } from './index';
import { OrganizationDTO, OrganizationStatus, StripeIntegrationStatus } from '@/dal/dto/organization.dto';
import { PhysicalLocationDocument, PhysicalLocationSchema } from './physical-location';

export interface StripeIntegrationSettingsDocument {
    status: StripeIntegrationStatus;
    stripe_account_id: string;
}

type OrganizationModelType = Model<OrganizationDocument>;

export interface OrganizationDocument extends Document{
    _id: Types.ObjectId;
    name: string;
    username: string;
    logo_url?: string;
    bio?: string;
    cover_image_id?: string;
    created_by_id?: Types.ObjectId;
    primary_location?: PhysicalLocationDocument;
    date_created: Date;
    status: OrganizationStatus;
    stripe_integration_settings?: StripeIntegrationSettingsDocument;
    allow_stripe?: boolean;
}

const stripeIntegrationSettingsSchema = new Schema<StripeIntegrationSettingsDocument>({
    status: {
        type: String,
        required: true,
        enum: Object.values(StripeIntegrationStatus),
        default: StripeIntegrationStatus.UNKNOWN,
    },
    stripe_account_id: {
        type: String,
        required: true,
        trim: true,
    },
}, { _id: false });

const organizationSchema = new Schema<OrganizationDocument, OrganizationModelType>({
    _id: {
        type: Schema.Types.ObjectId,
        required: true,
        default: () => new Types.ObjectId(),
    },
    name: {
        type: String,
        required: true,
        minlength: 1,
        maxlength: 25,
        trim: true,
    },
    username: {
        type: String,
        required: true,
        minlength: 1,
        maxlength: 15,
        trim: true,
        unique: true,
    },
    logo_url: {
        type: String,
        required: false,
        default: null,
        trim: true,
    },
    bio: {
        type: String,
        required: false,
        default: null,
        maxlength: 500,
        trim: true,
    },
    cover_image_id: {
        type: String,
        required: false,
        default: null,
        trim: true,
    },
    created_by_id: {
        type: Schema.Types.ObjectId,
        required: false,
        ref: 'User',
    },
    primary_location: {
        type: PhysicalLocationSchema,
        required: false,
        default: null,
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
        type: stripeIntegrationSettingsSchema,
        required: false,
        default: null,
    },
    allow_stripe: {
        type: Boolean,
        required: false,
        default: false,
    },
}, { timestamps: true });

export const OrganizationDocumentToDTO = (organization: OrganizationDocument): OrganizationDTO => {
    return {
        id: organization._id.toString(),
        name: organization.name,
        username: organization.username,
        logo_url: organization.logo_url ?? undefined,
        bio: organization.bio ?? undefined,
        cover_image_id: organization.cover_image_id ?? undefined,
        created_by_id: organization.created_by_id?.toString(),
        primary_location: organization.primary_location ? {
            id: organization.primary_location._id.toString(),
            name: organization.primary_location.name,
            address: organization.primary_location.address,
            city: organization.primary_location.city,
            state: organization.primary_location.state,
            zip_code: organization.primary_location.zip_code,
            coordinates: { latitude: organization.primary_location.coordinates.latitude, longitude: organization.primary_location.coordinates.longitude },
        } : undefined,
        date_created: new Date(organization.date_created),
        status: organization.status,
        stripe_integration_settings: organization.stripe_integration_settings ? {
            status: organization.stripe_integration_settings.status,
            stripe_account_id: organization.stripe_integration_settings.stripe_account_id,
        } : undefined,
        allow_stripe: organization.allow_stripe ?? false,
    }
}

export const OrganizationDTOToOrganizationDocument = (organizationDTO: OrganizationDTO): HydratedDocument<OrganizationDocument> => {
    return new OrganizationModel({
        _id: organizationDTO.id ? toMongooseId(organizationDTO.id) : undefined,
        name: organizationDTO.name,
        username: organizationDTO.username,
        logo_url: organizationDTO.logo_url ?? undefined,
        bio: organizationDTO.bio ?? undefined,
        cover_image_id: organizationDTO.cover_image_id ?? undefined,
        created_by_id: organizationDTO.created_by_id ? toMongooseId(organizationDTO.created_by_id) : undefined,
        primary_location: organizationDTO.primary_location ? {
            _id: organizationDTO.primary_location.id ? toMongooseId(organizationDTO.primary_location.id) : undefined,
            name: organizationDTO.primary_location.name,
            address: organizationDTO.primary_location.address,
            city: organizationDTO.primary_location.city,
            state: organizationDTO.primary_location.state,
            zip_code: organizationDTO.primary_location.zip_code,
            coordinates: { latitude: organizationDTO.primary_location.coordinates.latitude, longitude: organizationDTO.primary_location.coordinates.longitude },
        } : undefined,
        date_created: organizationDTO.date_created,
        status: organizationDTO.status,
        stripe_integration_settings: organizationDTO.stripe_integration_settings ? {
            status: organizationDTO.stripe_integration_settings.status,
            stripe_account_id: organizationDTO.stripe_integration_settings.stripe_account_id,
        } : undefined,
        allow_stripe: organizationDTO.allow_stripe ?? false,
    });
}

export const OrganizationModel = createModel<OrganizationDocument>('Organization', organizationSchema);