import mongoose, { Schema, Types, Model, Document } from 'mongoose';
import { createModel } from './index';
import { UserDTO, UserStatus, OrganizationRole } from '@/dal/dto/user.dto';
import { toMongooseId } from '../utils/mongooseId';
import { HydratedDocument } from 'mongoose';
import { ProfileVisibility } from '@/dal/dto/user.dto';
import { PhysicalLocation } from '@/dal/dto/physical-location.dto';
import { PhysicalLocationSchema } from './physical-location';

export interface OrganizationMembershipDocument {
  _id: Types.ObjectId;
  organization_id: mongoose.Types.ObjectId;
  role: OrganizationRole;
}

// Interface for the User document (what's stored in MongoDB)
export interface UserDocument extends Document {
  _id: Types.ObjectId;
  phone_number: string;
  email?: string;
  first_name: string;
  last_name?: string;
  profile_photo_id?: string;
  instagram?: string;
  date_created: Date;
  organizations: OrganizationMembershipDocument[];
  status: UserStatus;
  profile_visibility: ProfileVisibility;
  notify_of_nearby_plans: boolean;
  has_logged_in: boolean;
  last_location?: PhysicalLocation;
  blocked_user_ids?: string[];
}

type UserModelType = Model<UserDocument>

const organizationMembershipSchema = new Schema<OrganizationMembershipDocument>({
  _id: { type: Schema.Types.ObjectId, required: true, default: () => new Types.ObjectId() },
  organization_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  role: { type: String, enum: Object.values(OrganizationRole), required: true }
});

const userSchema = new Schema<UserDocument, UserModelType>({
  phone_number: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: false,
    sparse: true,
    trim: true,
  },
  first_name: { 
    type: String,
    required: true,
    minlength: 1,
    maxlength: 20,
    trim: true,
  },
  last_name: { 
    type: String, 
    required: false,
    minlength: 0,
    maxlength: 20,
    trim: true,
  },
  profile_photo_id: {
    type: String,
    required: false,
    default: null,
  },
  instagram: {
    type: String,
    required: false,
    trim: true,
  },
  date_created: {
    type: Date,
    required: true,
    default: Date.now
  },
  organizations: {
    type: [organizationMembershipSchema],
    required: true,
    default: []
  },
  status: {
    type: String,
    required: true,
    enum: Object.values(UserStatus),
    default: UserStatus.UNKNOWN,
  },
  profile_visibility: {
    type: String,
    required: true,
    enum: Object.values(ProfileVisibility),
    default: ProfileVisibility.PUBLIC,
  },
  has_logged_in: {
    type: Boolean,
    required: true,
    default: false,
  },
  last_location: {
    type: PhysicalLocationSchema,
    required: false,
    default: null,
  },
  notify_of_nearby_plans: {
    type: Boolean,
    required: false,
    default: true,
  },
  blocked_user_ids: {
    type: [String],
    required: false,
    default: [],
  },
}, {
  timestamps: true,
});

// Add sparse unique index on phone_number
userSchema.index({ phone_number: 1 }, { unique: true, sparse: true });

// Add index on organizations array
userSchema.index({ 'organizations.organization_id': 1 });

export const UserDocumentToUserDTO = (user: UserDocument): UserDTO => {
  return {
      id: user._id.toString(),
      phone_number: user.phone_number,
      first_name: user.first_name,
      email: user.email,
      last_name: user.last_name,
      profile_photo_id: user.profile_photo_id ?? undefined,
      instagram: user.instagram,
      date_created: user.date_created,
      organizations: user.organizations.map(o => ({
        id: o._id?.toString(),
        organization_id: o.organization_id.toString(),
        role: o.role
      })),
      status: user.status,
      profile_visibility: user.profile_visibility,
      has_logged_in: user.has_logged_in,
      last_location: user.last_location,
      notify_of_nearby_plans: user.notify_of_nearby_plans,
      blocked_user_ids: user.blocked_user_ids ?? [],
  }
}

export const UserDTOToUserDocument = (userDTO: UserDTO): HydratedDocument<UserDocument> => {
  const doc = new User({
    _id: toMongooseId(userDTO.id),
    phone_number: userDTO.phone_number,
    first_name: userDTO.first_name,
    email: userDTO.email,
    last_name: userDTO.last_name,
    profile_photo_id: userDTO.profile_photo_id ?? null,
    instagram: userDTO.instagram,
    date_created: userDTO.date_created,
    organizations: userDTO.organizations?.map(o => ({
      _id: toMongooseId(o.id),
      organization_id: toMongooseId(o.organization_id),
      role: o.role
    })),
    status: userDTO.status,
    profile_visibility: userDTO.profile_visibility,
    has_logged_in: userDTO.has_logged_in,
    last_location: userDTO.last_location,
    notify_of_nearby_plans: userDTO.notify_of_nearby_plans,
    blocked_user_ids: userDTO.blocked_user_ids ?? [],
  });

  return doc;
}


// Create and export the model
// Using type assertion to properly type the model with both instance and static methods
// Change to insantiated mongoose.Model<User> if any methods are added to the model
export const User = createModel<UserDocument>('User', userSchema); 