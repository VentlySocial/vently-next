import mongoose, { Schema, Document } from 'mongoose';
import { createModel } from './index';
import { UserDTO, UserStatus, OrganizationRole } from '@/dal/dto/user.dto';
import { toMongooseId } from '../utils/mongooseId';

export interface OrganizationMembershipDocument {
  organization_id: mongoose.Types.ObjectId;
  role: OrganizationRole;
}

// Interface for the User document (what's stored in MongoDB)
export interface UserDocument extends Document {
  phone_number: string;
  first_name: string;
  last_name: string;
  profile_photo_id: string | null;
  date_created: Date;
  organizations: OrganizationMembershipDocument[];
  status: UserStatus;
}

const userSchema = new Schema<UserDocument>({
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
    required: true,
    minlength: 1,
    maxlength: 20,
  },
  profile_photo_id: {
    type: String,
    required: false,
    default: null,
  },
  date_created: {
    type: Date,
    required: true,
    default: Date.now
  },
  organizations: {
    type: [{
        organization_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
        role: { type: String, enum: Object.values(OrganizationRole), required: true }
    }],
    required: true,
    default: [],
  },
  status: {
    type: String,
    required: true,
    enum: Object.values(UserStatus),
    default: UserStatus.UNKNOWN,
  },
}, {
  timestamps: true,
});

// Add index on organizations array
userSchema.index({ 'organizations.organization_id': 1 });

export const UserDocumentToUserDTO = (user: UserDocument): UserDTO => {
  return {
      id: (user._id as mongoose.Types.ObjectId).toString(),
      phone_number: user.phone_number,
      first_name: user.first_name,
      last_name: user.last_name,
      profile_photo_id: user.profile_photo_id ?? undefined,
      date_created: user.date_created,
      organizations: user.organizations.map(o => ({
        organization_id: o.organization_id.toString(),
        role: o.role
      })),
      status: user.status,
  }
}

type PartialUserDocument = Partial<Omit<UserDocument, keyof Document>> & {
  _id?: mongoose.Types.ObjectId;
  phone_number?: string;
  first_name?: string;
  last_name?: string;
  profile_photo_id?: string | null;
  date_created?: Date;
  organizations?: Array<{
    organization_id: mongoose.Types.ObjectId;
    role: OrganizationRole;
  }>;
  status?: UserStatus;
};

export const UserDTOToUserDocument = (userDTO: Partial<UserDTO>): Partial<UserDocument> => {
  const doc: PartialUserDocument = {};
  
  if (userDTO.id !== undefined) {
    doc._id = toMongooseId(userDTO.id);
  }
  
  if (userDTO.phone_number !== undefined) {
    doc.phone_number = userDTO.phone_number;
  }
  
  if (userDTO.first_name !== undefined) {
    doc.first_name = userDTO.first_name;
  }
  
  if (userDTO.last_name !== undefined) {
    doc.last_name = userDTO.last_name;
  }
  
  if (userDTO.profile_photo_id !== undefined) {
    doc.profile_photo_id = userDTO.profile_photo_id ?? null;
  }
  
  if (userDTO.date_created !== undefined) {
    doc.date_created = userDTO.date_created;
  }
  
  if (userDTO.organizations !== undefined) {
    doc.organizations = userDTO.organizations.map(o => ({
      organization_id: toMongooseId(o.organization_id),
      role: o.role
    }));
  }
  
  if (userDTO.status !== undefined) {
    doc.status = userDTO.status;
  }
  
  return doc;
}


// Create and export the model
// Using type assertion to properly type the model with both instance and static methods
// Change to insantiated mongoose.Model<User> if any methods are added to the model
export const User = createModel<UserDocument, mongoose.Model<UserDocument>>('User', userSchema); 