import mongoose, { Schema, model, Document } from 'mongoose';
import { TicketSaleStatus, PaymentMethod, TicketSaleDTO, TicketSaleItemDTO } from '@/dal/dto/ticket-sale.dto';

// Define the interface for the TicketSale document
export interface ITicketSale {
    _id: mongoose.Types.ObjectId;
    __v?: number;
    event_id: string;
    buyer_id: string;
    items: Array<{
        ticket_tier_id: string;
        quantity: number;
        unit_price: number;
        name: string;
    }>;
    total_amount: number;
    status: TicketSaleStatus;
    payment_method: PaymentMethod;
    payment_reference?: string;
    processed_at?: Date;
    refunded_at?: Date;
    cancelled_at?: Date;
    metadata?: Record<string, any>;
    created_at: Date;
    updated_at: Date;
}

// Define the document type that combines Mongoose Document with our interface
export type TicketSaleDocument = mongoose.Document<unknown, {}, ITicketSale> & ITicketSale & {
    _id: mongoose.Types.ObjectId;
};

// Define the schema
const ticketSaleItemSchema = new Schema({
    ticket_tier_id: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unit_price: { type: Number, required: true, min: 0 },
    name: { type: String, required: true }
}, { _id: false });

const ticketSaleSchema = new Schema({
    event_id: { type: String, required: true, index: true },
    buyer_id: { type: String, required: true, index: true },
    items: { type: [ticketSaleItemSchema], required: true },
    total_amount: { type: Number, required: true, min: 0 },
    status: {
        type: String,
        enum: Object.values(TicketSaleStatus),
        default: TicketSaleStatus.PENDING,
        index: true
    },
    payment_method: {
        type: String,
        enum: Object.values(PaymentMethod),
        required: true
    },
    payment_reference: { type: String },
    processed_at: { type: Date },
    refunded_at: { type: Date },
    cancelled_at: { type: Date },
    metadata: { type: Schema.Types.Mixed }
}, {
    timestamps: {
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    }
});

// Add indexes
ticketSaleSchema.index({ event_id: 1, buyer_id: 1 });
ticketSaleSchema.index({ 'payment_reference': 1 }, { unique: true, sparse: true });

// Create and export the model
export const TicketSale = (mongoose.models.TicketSale as mongoose.Model<TicketSaleDocument>) || 
    model<TicketSaleDocument>('TicketSale', ticketSaleSchema);

// Conversion functions
export const TicketSaleDocumentToDTO = (doc: TicketSaleDocument): TicketSaleDTO => {
    return {
        id: doc._id.toString(),
        event_id: doc.event_id,
        buyer_id: doc.buyer_id,
        items: doc.items.map(item => ({
            ticket_tier_id: item.ticket_tier_id,
            quantity: item.quantity,
            unit_price: item.unit_price,
            name: item.name
        })),
        total_amount: doc.total_amount,
        status: doc.status,
        payment_method: doc.payment_method,
        payment_reference: doc.payment_reference,
        processed_at: doc.processed_at,
        refunded_at: doc.refunded_at,
        cancelled_at: doc.cancelled_at,
        metadata: doc.metadata,
        created_at: doc.created_at,
        updated_at: doc.updated_at
    };
};

export const TicketSaleDTOToDocument = (dto: Partial<TicketSaleDTO> & { items?: Array<Partial<TicketSaleItemDTO>> }): Partial<ITicketSale> => ({
    event_id: dto.event_id,
    buyer_id: dto.buyer_id,
    items: dto.items?.map(item => ({
        ticket_tier_id: item.ticket_tier_id!,
        quantity: item.quantity!,
        unit_price: item.unit_price!,
        name: item.name || `Ticket Tier ${item.ticket_tier_id}`
    })),
    total_amount: dto.total_amount,
    status: dto.status,
    payment_method: dto.payment_method,
    payment_reference: dto.payment_reference,
    processed_at: dto.processed_at,
    refunded_at: dto.refunded_at,
    cancelled_at: dto.cancelled_at,
    metadata: dto.metadata
});
