import { Schema, Types, Model, HydratedDocument, Document } from 'mongoose';
import { createModel, toMongooseId } from './index';
import { TicketDTO } from '@/dal/dto/tickets.dto';

export interface TicketDocument extends Document {
    _id: Types.ObjectId;
    attendee_id: Types.ObjectId;
    event_id: Types.ObjectId;
    ticket_tier_id: Types.ObjectId;
    transaction_id: Types.ObjectId;
    is_checked_in: boolean;
    is_void: boolean;
}

type TicketModelType = Model<TicketDocument>;

const ticketSchema = new Schema<TicketDocument, TicketModelType>({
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
        type: Schema.Types.ObjectId,
        required: true,
    },
    transaction_id: {
        type: Schema.Types.ObjectId,
        required: true,
        index: true,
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
        ticket_tier_id: ticket.ticket_tier_id.toString(),
        transaction_id: ticket.transaction_id.toString(),
        is_checked_in: ticket.is_checked_in,
        is_void: ticket.is_void,
    };
};

export const TicketDTOToTicketDocument = (ticket: TicketDTO): HydratedDocument<TicketDocument> => {
    return new TicketModel({
        _id: toMongooseId(ticket.id),
        attendee_id: toMongooseId(ticket.attendee_id),
        event_id: toMongooseId(ticket.event_id),
        ticket_tier_id: toMongooseId(ticket.ticket_tier_id),
        transaction_id: toMongooseId(ticket.transaction_id),
        is_checked_in: ticket.is_checked_in,
        is_void: ticket.is_void,
    });
};

export const TicketModel = createModel<TicketDocument>('Ticket', ticketSchema);
