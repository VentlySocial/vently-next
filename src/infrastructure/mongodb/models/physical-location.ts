import { Schema, Types } from 'mongoose';

export interface PhysicalLocationDocument {
    _id: Types.ObjectId;
    name: string;
    address: string;
    city: string;
    state: string;
    zip_code: string;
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
    },
    address: {
        type: String,
        required: true,
        minlength: 1,
        maxlength: 100,
    },
    city: {
        type: String,
        required: true,
        minlength: 1,
        maxlength: 50,
    },
    state: {
        type: String,
        required: true,
        minlength: 1,
        maxlength: 50,
    },
    zip_code: {
        type: String,
        required: true,
        minlength: 1,
        maxlength: 10,
    },
    coordinates: {
        latitude: { type: Number, required: true },
        longitude: { type: Number, required: true },
    },
});