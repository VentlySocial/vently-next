import mongoose, { Schema, Document } from 'mongoose';
import { createModel } from './index';

export enum UserStatus {
    UNKNOWN = 'unknown',
    ACTIVE = 'active',
    PENDING = 'pending',
    DELETED = 'deleted',
}

export interface UserDocument extends Document {
    phone_number: string;
    name: {
        first_name: string;
        last_name: string;
    };
    image_url: string | null;
    community_id: mongoose.Types.ObjectId;
    //Date created in milliseconds since epoch, since it is for record keeping
    date_created: number;
    last_active: Date;
    purchases: mongoose.Types.ObjectId[];
    //The source of the user, e.g. "website", "email", "phone", "social media", etc.
    //add back later or just add data to a spreadsheet for Gargi/Nick
    // source: string;
    status: UserStatus;
}

const userSchema = new Schema<UserDocument>({
    phone_number: {
        type: String,
        required: true,
        unique: true,
    },
    name: {
        first_name: {
            type: String,
            required: true,
            minlength: 1,
            maxlength: 20,
        },
        last_name: {
            type: String,
            required: true,
            minlength: 1,
            maxlength: 20,
        },
    },  
    image_url: {
        type: String,
        required: false,
        default: null,
    },
    community_id: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Community',
    },
    date_created: {
        type: Number,
        required: false,
    },
    last_active: {
        type: Date,
        required: false,
    },
    purchases: {
        type: [mongoose.Schema.Types.ObjectId],
        required: false,
        ref: 'TicketSale',
        default: [],
    },
    status: {
        type: String,
        required: true,
        enum: UserStatus,
        default: UserStatus.UNKNOWN,
    },
}, {
    timestamps: true,
});

userSchema.index({ 
    community_id: 1,
    last_active: -1,
});
userSchema.index({
    community_id: 1,
    'name.first_name': 'text',
    'name.last_name': 'text',
});

// Set date_created only on new documents
userSchema.pre('save', function(next) {
    if (this.isNew) {
        this.date_created = Date.now()
        this.last_active = new Date(this.date_created)
    }
    next();
});

//Create and export the model
export const User = createModel<UserDocument, mongoose.Model<UserDocument>>('User', userSchema);

export type UpdateUser = {_id: mongoose.Types.ObjectId} & Partial<Omit<UserDocument, 'community_id' | 'date_created' | 'last_active' | 'purchases' | '_id' | 'status'>>