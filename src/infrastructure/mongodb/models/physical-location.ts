import { Schema, Types } from 'mongoose';

export interface PhysicalLocationDocument {
    _id: Types.ObjectId;
    name: string;
    address?: string;
    city?: string;
    state?: string;
    zip_code?: string;
    coordinates: {
        latitude: number;
        longitude: number;
    };
}

export const PhysicalLocationSchema = new Schema<PhysicalLocationDocument>({
    _id: {
        type: Schema.Types.ObjectId,
        required: true,
        default: () => new Types.ObjectId(),
    },
    name: {
        type: String,
        required: true,
        minlength: 1,
        maxlength: 50,
        trim: true,
    },
    address: {
        type: String,
        required: false,
        minlength: 0,
        maxlength: 100,
        trim: true,
    },
    city: {
        type: String,
        required: false,
        minlength: 0,
        maxlength: 50,
        trim: true,
    },
    state: {
        type: String,
        required: false,
        minlength: 0,
        maxlength: 50,
        trim: true,
    },
    zip_code: {
        type: String,
        required: false,
        minlength: 0,
        maxlength: 10,
        trim: true,
    },
    coordinates: {
        latitude: { type: Number, required: true },
        longitude: { type: Number, required: true },
    },
});