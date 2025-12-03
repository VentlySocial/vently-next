import { PhysicalLocation } from "./physical-location.dto";
import { BaseDTO } from "./base.dto";

// ============================================================================
// ENUMS
// ============================================================================

export enum RevenuePeriod {
    LAST_24_HOURS = 'last_24_hours',
    LAST_7_DAYS = 'last_7_days',
    LAST_30_DAYS = 'last_30_days',
    LIFETIME = 'lifetime',
}

export enum EventStatus {
    UNKNOWN = 'unknown',
    ACTIVE = 'active',
    DRAFT = 'draft',
    DELETED = 'deleted',
}

export enum TicketingType {
    NONE = 'none',
    FIRST_PARTY = 'first_party',
    THIRD_PARTY = 'third_party',
}

export enum LineupEntryType {
    ARTIST = 'artist',
    DJ = 'dj',
    VENUE = 'venue',
    COHOST = 'cohost',
    PRODUCER = 'producer',
    OTHER = 'other',
}

export enum PaymentProvider {
    NONE = 'none',
    STRIPE = 'stripe'
}

export enum TicketTransactionStatus {
    UNKNOWN = 'unknown',
    SALE_PENDING = 'sale_pending',
    SALE_COMPLETED = 'sale_completed',
    CHARGE_BACK = 'charge_back',
    REFUNDED = 'refunded',
    CANCELLED = 'cancelled',
}

export enum MusicGenres {
    COUNTRY = 'Country',
    DUBSTEP = 'Dubstep',
    ELECTRONIC = 'Electronic',
    HIP_HOP = 'Hip Hop',
    HOUSE = 'House',
    JAZZ = 'Jazz',
    POP = 'Pop',
    R_AND_B = 'R&B',
    REGGAE = 'Reggae',
    ROCK = 'Rock',
    TECHNO = 'Techno',
    OTHER = 'Other'
}

export interface LineupEntry {
    id: string;
    name: string;
    lineup_type: LineupEntryType;
    photo_id?: string | null;
    index: number;
}

export interface PromoCode {
    id: string;
    code: string;
    discount_type: 'percentage' | 'fixed_amount';
    discount_value: number;
    max_uses?: number;
    applicable_ticket_tier_ids?: string[];
    uses: number;
    begins_at?: Date;
    expires_at?: Date;
}

// ============================================================================
// INTERFACES - TICKETING
// ============================================================================

export interface TicketTier {
    id?: string;
    name: string;
    description?: string;
    price?: number | null;
    capacity?: number | null;
    number_remaining?: number | null;
    sold?: number;
    sales_window?: {
        start_date: Date;
        end_date?: Date;
        timezone: string;
    };
}

export interface TicketTransaction {
    id: string;
    attendee_id: string;
    transaction_status: TicketTransactionStatus;
    payment_provider: PaymentProvider;
    external_transaction_id?: string;
    external_customer_id?: string;
    total_amount?: number;
    total_tax?: number;
    total_fee?: number;
    total_refunded?: number;
    purchase_date: Date;
    refund_date?: Date;
    tickets: string[];
}

// ============================================================================
// INTERFACES - EVENT SERIES
// ============================================================================

export enum EventSeriesType {
    NOT_SERIES = 'not_series',
    WEEKLY = 'weekly',
    MONTHLY = 'monthly',
}

// ============================================================================
// INTERFACES - EVENT DTOs
// ============================================================================

export interface EventDTO extends BaseDTO {
    id?: string;
    organization_id: string;
    name: string;
    flyer_image_id?: string | null;
    description: string;
    music_genres?: MusicGenres[];
    ticketing_type?: TicketingType;
    third_party_ticketing_details?: {
        provider_name?: string;
        event_id?: string;
        event_page_url?: string;
        min_price?: number;
        max_price?: number;
    };
    event_times: {
        start_date: Date;
        end_date?: Date;
        timezone: string;
    };
    status: EventStatus;
    geo_area_name: string;
    location: PhysicalLocation;
    ticket_tiers?: TicketTier[];
    lineup?: LineupEntry[];
    ticket_transactions?: TicketTransaction[];
    promo_codes?: PromoCode[];
    web_links?: string[];
    is_event_series: boolean;
    event_series_parent_id?: string;
    is_scrapped: boolean;
    created_by_id: string;
    featured?: boolean;
    primary_color?: string;
    is_event_series_parent?: boolean;
    event_series_type?: EventSeriesType;
    event_series_selections?: number[];
    emoji?: string;
    rsvps?: string[];
}

export type EventResponseDTO = Omit<EventDTO, 'is_scrapped' | 'ticket_transactions' | 'promo_codes'>;