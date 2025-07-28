import { Schema, Types, Model, HydratedDocument, Document } from 'mongoose';
import { createModel } from './index';
import { TransactionDTO, TransactionStatus } from '@/dal/dto/transactions.dto';

export interface TransactionDocument extends Document {
  _id: Types.ObjectId;
  organization_id: Types.ObjectId;
  attendee_id: Types.ObjectId;
  event_id: Types.ObjectId;
  amount_paid: number;
  tax_amount: number;
  discount_amount?: number;
  total_price: number;
  amount_refunded: number;
  currency: string;
  status: TransactionStatus;
  date_completed?: Date;
  date_refunded?: Date;
  date_voided?: Date;
}

type TransactionModelType = Model<TransactionDocument>;

const transactionSchema = new Schema<TransactionDocument, TransactionModelType>({
  organization_id: { type: Schema.Types.ObjectId, required: true, ref: 'Organization' },
  attendee_id: { type: Schema.Types.ObjectId, required: true, ref: 'Attendee' },
  event_id: { type: Schema.Types.ObjectId, required: true, ref: 'Event' },
  amount_paid: { type: Number, required: true, min: 0 },
  tax_amount: { type: Number, required: true, min: 0 },
  discount_amount: { type: Number, required: false, min: 0, default: 0 },
  total_price: { type: Number, required: true, min: 0 },
  amount_refunded: { type: Number, required: true, min: 0, default: 0 },
  currency: { type: String, required: true, default: 'USD', trim: true },
  status: { type: String, required: true, enum: Object.values(TransactionStatus), default: TransactionStatus.PENDING },
  date_completed: { type: Date, required: false },
  date_refunded: { type: Date, required: false },
  date_voided: { type: Date, required: false },
}, { timestamps: true });

// Indexes for better query performance
transactionSchema.index({ organization_id: 1 });
transactionSchema.index({ attendee_id: 1 });
transactionSchema.index({ event_id: 1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ date_completed: 1 });

export const TransactionDocumentToDTO = (transaction: TransactionDocument): TransactionDTO => {
  return {
    id: transaction._id.toString(),
    organization_id: transaction.organization_id.toString(),
    attendee_id: transaction.attendee_id.toString(),
    event_id: transaction.event_id.toString(),
    amount_paid: transaction.amount_paid,
    tax_amount: transaction.tax_amount,
    discount_amount: transaction.discount_amount,
    total_price: transaction.total_price,
    amount_refunded: transaction.amount_refunded,
    currency: transaction.currency,
    status: transaction.status,
    date_completed: transaction.date_completed,
    date_refunded: transaction.date_refunded,
    date_voided: transaction.date_voided,
  };
};

export const TransactionDTOToTransactionDocument = (transactionDTO: TransactionDTO): HydratedDocument<TransactionDocument> => {
  const transaction = new TransactionModel({
    _id: transactionDTO.id ? new Types.ObjectId(transactionDTO.id) : new Types.ObjectId(),
    organization_id: new Types.ObjectId(transactionDTO.organization_id),
    attendee_id: new Types.ObjectId(transactionDTO.attendee_id),
    event_id: new Types.ObjectId(transactionDTO.event_id),
    amount_paid: transactionDTO.amount_paid,
    tax_amount: transactionDTO.tax_amount,
    discount_amount: transactionDTO.discount_amount,
    total_price: transactionDTO.total_price,
    amount_refunded: transactionDTO.amount_refunded,
    currency: transactionDTO.currency,
    status: transactionDTO.status,
    date_completed: transactionDTO.date_completed,
    date_refunded: transactionDTO.date_refunded,
    date_voided: transactionDTO.date_voided,
  });

  return transaction;
};

export const TransactionModel = createModel<TransactionDocument>('Transaction', transactionSchema); 