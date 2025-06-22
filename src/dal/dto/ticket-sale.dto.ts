import { BaseDTO } from "./base.dto";

// ============================================================================
// ENUMS
// ============================================================================

export enum TicketSaleStatus {
    PENDING = 'pending',
    COMPLETED = 'completed',
    REFUNDED = 'refunded',
    CANCELLED = 'cancelled',
    FAILED = 'failed'
}

export enum PaymentMethod {
    CREDIT_CARD = 'credit_card',
    DEBIT_CARD = 'debit_card',
    PAYPAL = 'paypal',
    CRYPTO = 'crypto',
    OTHER = 'other'
}

// ============================================================================
// INTERFACES - TICKET SALE DTOs
// ============================================================================

export interface TicketSaleItemDTO {
    ticket_tier_id: string;
    quantity: number;
    unit_price: number;
    name: string;
}

export interface TicketSaleDTO extends BaseDTO {
    id: string;
    event_id: string;
    buyer_id: string;
    items: TicketSaleItemDTO[];
    total_amount: number;
    status: TicketSaleStatus;
    payment_method: PaymentMethod;
    payment_reference?: string;
    processed_at?: Date;
    refunded_at?: Date;
    cancelled_at?: Date;
    metadata?: Record<string, any>;
}

export interface CreateTicketSaleDTO extends BaseDTO {
    event_id: string;
    buyer_id: string;
    items: Omit<TicketSaleItemDTO, 'name'>[];
    payment_method: PaymentMethod;
    payment_reference?: string;
    metadata?: Record<string, any>;
}

export interface UpdateTicketSaleDTO extends BaseDTO {
    status?: TicketSaleStatus;
    payment_reference?: string;
    processed_at?: Date;
    refunded_at?: Date;
    cancelled_at?: Date;
    metadata?: Record<string, any>;
}
