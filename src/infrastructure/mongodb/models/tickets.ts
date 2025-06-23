import mongoose, { Schema, Document, Types } from 'mongoose';
import { createModel, toMongooseId } from './index';
import { TicketDTO } from '@/dal/dto/tickets.dto';

export interface TicketDocument extends Document {
  _id: Types.ObjectId;
  attendee_id: Types.ObjectId;
  event_id: Types.ObjectId;
  ticket_tier_id: string;
  transaction_id: string;
  is_checked_in: boolean;
  is_void: boolean;
}

const ticketSchema = new Schema<TicketDocument>({
  _id: {
    type: Schema.Types.ObjectId,
    required: true,
    default: () => new Types.ObjectId(),
  },
  attendee_id: {
    type: Schema.Types.ObjectId,
    ref: 'Attendee',
    required: true,
    index: true,
  },
  event_id: {
    type: Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
    index: true,
  },
  ticket_tier_id: {
    type: String,
    required: true,
    validate: {
      validator: function(v: string) {
        return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
      },
      message: 'ticket_tier_id must be a valid GUID'
    }
  },
  transaction_id: {
    type: String,
    required: true,
    index: true,
    validate: {
      validator: function(v: string) {
        return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
      },
      message: 'transaction_id must be a valid GUID'
    }
  },
  is_checked_in: {
    type: Boolean,
    required: true,
    default: false,
  },
  is_void: {
    type: Boolean,
    required: true,
    default: false,
  },
}, {
  timestamps: true,
});

ticketSchema.index({ attendee_id: 1, event_id: 1 });

export const TicketDocumentToDTO = (ticket: TicketDocument): TicketDTO => {
  return {
    id: ticket._id.toString(),
    attendee_id: ticket.attendee_id.toString(),
    event_id: ticket.event_id.toString(),
    ticket_tier_id: ticket.ticket_tier_id,
    transaction_id: ticket.transaction_id,
    is_checked_in: ticket.is_checked_in,
    is_void: ticket.is_void,
  };
};

type PartialTicketDocument = Partial<Omit<TicketDocument, keyof Document>> & {
  _id?: Types.ObjectId;
  attendee_id?: Types.ObjectId;
  event_id?: Types.ObjectId;
  ticket_tier_id?: string;
  transaction_id?: string;
  is_checked_in?: boolean;
  is_void?: boolean;
};

export const TicketDTOToTicketDocument = (ticket: Partial<TicketDTO>): Partial<TicketDocument> => {
  const doc: PartialTicketDocument = {};
  
  if (ticket.id !== undefined) {
    doc._id = toMongooseId(ticket.id);
  }
  
  if (ticket.attendee_id !== undefined) {
    doc.attendee_id = toMongooseId(ticket.attendee_id);
  }
  
  if (ticket.event_id !== undefined) {
    doc.event_id = toMongooseId(ticket.event_id);
  }
  
  if (ticket.ticket_tier_id !== undefined) {
    doc.ticket_tier_id = ticket.ticket_tier_id;
  }
  
  if (ticket.transaction_id !== undefined) {
    doc.transaction_id = ticket.transaction_id;
  }
  
  if (ticket.is_checked_in !== undefined) {
    doc.is_checked_in = ticket.is_checked_in;
  }
  
  if (ticket.is_void !== undefined) {
    doc.is_void = ticket.is_void;
  }
  
  return doc;
};

export const Ticket = createModel<TicketDocument, mongoose.Model<TicketDocument>>('Ticket', ticketSchema);
