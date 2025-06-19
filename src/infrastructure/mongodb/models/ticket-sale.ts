import mongoose, { Schema, Document } from 'mongoose';
import { createModel } from './index';
import { TicketSaleDTO, TicketSaleStatusDTO } from '@/dal/dto/ticket-sale-dto';

export interface TicketTier {
  id: string;
  name: string;
  description: string;
  //Stored in cents, free if null
  price: number | null;
  //Unlimited capacity if null
  capacity: number | null;
  //Number of tickets remaining, null if unlimited
  number_remaining: number | null;
  sold: number
  sales_window: {
      //Date object will include day and time
      date: Date;
      //Duration in seconds
      duration: number;
      timezone: string;
  };
  //TODO: add coupon logic
}

export interface Sale {
  ticket_sale_id: mongoose.Types.ObjectId;
  user_id: mongoose.Types.ObjectId;
  status: TicketSaleStatus;
  ticket_tier_id: string;
}

export enum TicketSaleStatus {
  UNKNOWN = 'unknown',
  ACTIVE = 'active',
  REDEEMED = 'redeemed',
  REFUNDED = 'refunded',
}

export interface TicketSaleDocument extends Document {
  user_id: mongoose.Types.ObjectId;
  event_id: mongoose.Types.ObjectId;
  //May want to track community_id here as well?
  //we track the sale id in the user and well as the event, so may be redundant
  //since those are already linked to a community
  ticket_tier_id: string;
  purchase_info: {
    stripe_id: string;
    purchase_date: number;
  }
  //in cents
  price: number;
  status: TicketSaleStatus;
}

const ticketSaleSchema = new Schema<TicketSaleDocument>({
  user_id: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  event_id: {
    type: Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
  },
  ticket_tier_id: {
    type: String,
    required: true,
  },
  purchase_info: {
    stripe_id: {
      type: String,
      required: true,
    },
    purchase_date: {
      type: Number,
      required: true,
      default: () => Date.now(),
      validate: {
        validator: function(value: number) {
          return Number.isInteger(value);
        },
        message: 'Purchase date must be an integer',
      },
    },
  },
  price: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
    validate: {
      validator: function(value: number) {
        return Number.isInteger(value);
      },
      message: 'Price must be an integer',
    },
  },
  status: {
    type: String,
    required: true,
    enum: TicketSaleStatus,
    default: TicketSaleStatus.UNKNOWN,
  },
}, {
  timestamps: true,
});

// Add indexes
// Sort by the Event ID and user
ticketSaleSchema.index({ event_id: -1, ticket_tier_id: 1, user_id: 1 });
// Sort by the event ID and by status
ticketSaleSchema.index({ event_id: 1, status: 1 });
// Sort by user ID


export const TicketSaleDocumentToDTO = (ticketSale: TicketSaleDocument): TicketSaleDTO => {
  return {
      id: ticketSale.id,
      user_id: ticketSale.user_id.toString(),
      event_id: ticketSale.event_id.toString(),
      ticket_tier_id: ticketSale.ticket_tier_id,
      status: ticketSale.status as unknown as TicketSaleStatusDTO,
      purchase_info: ticketSale.purchase_info,
      price: ticketSale.price,
  }
}

// Create and export the model
export const TicketSale = createModel<TicketSaleDocument, mongoose.Model<TicketSaleDocument>>('TicketSale', ticketSaleSchema); 