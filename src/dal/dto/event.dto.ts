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
    TECHNO = 'techno',
    HOUSE = 'house',
    TRANCE = 'trance',
    DUBSTEP = 'dubstep',
    DRUM_AND_BASS = 'drum_and_bass',
    AMBIENT = 'ambient',
    ELECTRONIC = 'electronic',
    HIP_HOP = 'hip_hop',
    RAP = 'rap',
    ROCK = 'rock',
    METAL = 'metal',
    PUNK = 'punk',
    JAZZ = 'jazz',
    BLUES = 'blues',
    COUNTRY = 'country',
    FOLK = 'folk',
    POP = 'pop',
    R_AND_B = 'r_and_b',
    REGGAE = 'reggae',
    DANCEHALL = 'dancehall',
    WORLD = 'world',
    CLASSICAL = 'classical',
    EXPERIMENTAL = 'experimental',
    INDUSTRIAL = 'industrial',
    HARDCORE = 'hardcore',
    BREAKBEAT = 'breakbeat',
    GARAGE = 'garage',
    GRIME = 'grime',
    TRAP = 'trap',
    FUTURE_BASS = 'future_bass',
    OTHER = 'other'
}

export interface LineupEntry {
    id: string;
    name: string;
    lineup_type: LineupEntryType;
    photo_id?: string;
    index?: number;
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

export interface EntryTicketGroup {
    ticket_tier_id: string;
    ticket_tier_name: string;
    price: number;
    tax: number;
    fee: number;
    quantity: number;
    checked_in: number;
}

export interface TicketTier {
    id: string;
    name: string;
    description: string;
    // Stored in cents, free if null
    price: number | null;
    // Unlimited capacity if null
    capacity: number | null;
    // Number of tickets remaining, null if unlimited
    number_remaining: number | null;
    sold: number;
    sales_window: {
        // Date object will include day and time
        date: Date;
        // Duration in seconds
        duration: number;
        timezone: string;
    };
}

export interface TicketTransaction {
    id: string;
    user_id: string;
    transaction_status: TicketTransactionStatus;
    payment_provider: PaymentProvider;
    external_transaction_id: string;
    external_customer_id: string;
    total_amount: number;
    total_tax: number;
    total_fee: number;
    total_refunded?: number;
    purchase_date: Date;
    refund_date?: Date;
    entry_ticket_groups: EntryTicketGroup[];
}

// ============================================================================
// INTERFACES - EVENT DTOs
// ============================================================================

export interface EventDTO extends BaseDTO {
    id: string;
    organization_id: string;
    name: string;
    flyer_image_id?: string;
    description: string;
    music_genres?: MusicGenres[];
    ticketing_type?: TicketingType;
    third_party_ticketing_details?: {
        provider_name: string;
        event_id?: string;
        event_page_url: string;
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
}

export interface CreateEventDTO extends Omit<EventDTO, 'id' | 'created_at' | 'updated_at' | 'ticket_transactions' | 'is_scrapped'> {
    organization_id: string;
    name: string;
    flyer_image_id?: string;
    description: string;
    music_genres?: MusicGenres[];
    ticketing_type?: TicketingType;
    third_party_ticketing_details?: {
        provider_name: string;
        event_id?: string;
        event_page_url: string;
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
    promo_codes?: PromoCode[];
    web_links?: string[];
    is_event_series: boolean;
    event_series_parent_id?: string;
    created_by_id: string;
}

export interface UpdateEventDTO extends Partial<Omit<EventDTO, 'id' | 'community_id' | 'created_by_id' | 'is_scrapped' | 'ticket_transactions'>> {
    _id: string;
}
