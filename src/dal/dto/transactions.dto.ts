import { BaseDTO } from "./base.dto";

export enum TransactionStatus {
    PENDING = 'pending_payment',
    COMPLETED = 'completed_payment',
    FAILED = 'failed_payment',
    REFUNDED = 'refunded',
    VOIDED = 'voided',
    EXPIRED = 'expired',
    CANCELLED = 'cancelled',
    PROCESSING = 'processing',
    AUTHORIZED = 'authorized',
}

export interface TransactionDetailsDTO extends BaseDTO {
    id?: string;
    ticket_tier_id: string;
    quantity: number;
}

export interface TransactionDTO extends BaseDTO {
    id?: string;
    organization_id: string;
    attendee_id: string;
    event_id: string;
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
    details?: TransactionDetailsDTO[];
}