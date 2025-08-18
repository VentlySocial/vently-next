import { Schema, model, Document } from 'mongoose';

export interface ReportDocument extends Document {
  user_id: string;
  report_type: string;
  entity_id: string;
  comment?: string;
  status: string;
  created_at: Date;
  updated_at: Date;
}

const reportSchema = new Schema<ReportDocument>({
  user_id: {
    type: String,
    required: true,
    index: true
  },
  report_type: {
    type: String,
    required: true,
    enum: ['user', 'group', 'plan', 'message', 'other']
  },
  entity_id: {
    type: String,
    required: true,
    index: true
  },
  comment: {
    type: String,
    maxlength: 1000
  },
  status: {
    type: String,
    required: true,
    enum: ['pending', 'reviewing', 'resolved', 'dismissed'],
    default: 'pending'
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

reportSchema.index({ user_id: 1, entity_id: 1 });
reportSchema.index({ status: 1, created_at: -1 });

export const Report = model<ReportDocument>('Report', reportSchema);
