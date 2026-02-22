import { Schema, Types, Model, HydratedDocument, Document } from 'mongoose';
import { createModel } from './index';
import { toMongooseId } from '../utils/mongooseId';
import { PhysicalLocationDocument } from './physical-location';
import {
  EventDTO, EventStatus, MusicGenres, TicketingType, LineupEntryType, TicketTransactionStatus, PaymentProvider,
  EventSeriesType
} from '@/dal/dto/event.dto';
import { PhysicalLocationSchema } from './physical-location';

export interface TicketTransactionDocument {
  _id: Types.ObjectId;
  attendee_id: Types.ObjectId;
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
  tickets: Types.ObjectId[];
}

export interface SalesWindowDocument {
  start_date: Date;
  end_date?: Date;
  timezone: string;
}

export interface TicketTierDocument {
  _id: Types.ObjectId;
  name: string;
  description?: string;
  sold?: number;
  price?: number;
  capacity?: number;
  number_remaining?: number;
  sales_window?: SalesWindowDocument;
}

export interface LineupEntryItemDocument {
  _id: Types.ObjectId;
  name: string;
  lineup_type: LineupEntryType;
  photo_id: string | null;
  index: number;
}


export interface PromoCodeDocument {
  _id: Types.ObjectId;
  code: string;
  discount_type: 'percentage' | 'fixed_amount';
  discount_value: number;
  max_uses: number;
  applicable_ticket_tier_ids: Types.ObjectId[];
  uses: number;
  begins_at: Date;
  expires_at: Date;
}

export interface EventDocument extends Document {
  _id: Types.ObjectId;
  organization_id: Types.ObjectId;
  name: string;
  flyer_image_id: string | null;
  description: string;
  music_genres: MusicGenres[];
  ticketing_type: TicketingType;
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
  location: PhysicalLocationDocument;
  ticket_tiers?: TicketTierDocument[];
  ticket_transactions?: TicketTransactionDocument[];
  promo_codes?: PromoCodeDocument[];
  lineup?: LineupEntryItemDocument[];
  web_links?: string[];
  is_event_series: boolean;
  event_series_parent_id?: Types.ObjectId;
  is_scrapped: boolean;
  created_by_id: Types.ObjectId;
  featured?: boolean;
  primary_color?: string;
    is_event_series_parent?: boolean;
    event_series_type?: EventSeriesType;
    event_series_selections?: number[];
    emoji?: string;
    rsvps?: Types.ObjectId[];
}

type EventModelType = Model<EventDocument>;

const lineupItemSchema = new Schema<LineupEntryItemDocument>({
  _id: { type: Schema.Types.ObjectId, required: true, default: () => new Types.ObjectId() },
  name: { type: String, required: true, trim: true },
  lineup_type: { type: String, enum: Object.values(LineupEntryType), required: true },
  photo_id: { type: String, required: false, trim: true },
  index: { type: Number, required: false },
});

const promoCodeSchema = new Schema<PromoCodeDocument>({
  _id: { type: Schema.Types.ObjectId, required: true, default: () => new Types.ObjectId() },
  code: { type: String, required: true, trim: true },
  discount_type: { type: String, enum: ['percentage', 'fixed_amount'], required: true },
  discount_value: { type: Number, required: true },
  max_uses: { type: Number, required: false },
  applicable_ticket_tier_ids: { type: [String], required: false },
  uses: { type: Number, required: true, default: 0 },
  begins_at: { type: Date, required: false },
  expires_at: { type: Date, required: false },
}, { _id: false });

const ticketTransactionSchema = new Schema<TicketTransactionDocument>({
  _id: { type: Schema.Types.ObjectId, required: true, default: () => new Types.ObjectId() },
  attendee_id: { type: Schema.Types.ObjectId, required: true, ref: 'Attendee' },
  transaction_status: { type: String, enum: Object.values(TicketTransactionStatus), required: true },
  payment_provider: { type: String, enum: Object.values(PaymentProvider), required: true },
  external_transaction_id: { type: String, required: false, trim: true },
  external_customer_id: { type: String, required: false, trim: true },
  total_amount: { type: Number, required: false },
  total_tax: { type: Number, required: false },
  total_fee: { type: Number, required: true },
  total_refunded: { type: Number, required: false },
  purchase_date: { type: Date, required: true },
  refund_date: { type: Date, required: false },
  tickets: { type: [Schema.Types.ObjectId], required: true, ref: 'Ticket' },
});

const salesWindowSchema = new Schema<SalesWindowDocument>({
  start_date: { type: Date, required: true },
  end_date: { type: Date, required: false },
  timezone: { type: String, required: true, trim: true },
});

const ticketTierSchema = new Schema<TicketTierDocument>({
  _id: { type: Schema.Types.ObjectId, required: true, default: () => new Types.ObjectId() },
  name: { type: String, required: false, minlength: 0, maxlength: 50, default: '', trim: true },
  description: { type: String, required: false, minlength: 0, maxlength: 500, default: '', trim: true },
  sold: { type: Number, required: true, default: 0, min: 0 },
  price: { type: Number, required: false, default: null, min: 0 },
  capacity: { type: Number, required: false, default: null, min: 0 },
  number_remaining: { type: Number, required: false, default: null, min: 0 },
  sales_window: {
    type: salesWindowSchema,
    required: false,
    default: null,
  },
}, { _id: false });

const eventSchema = new Schema<EventDocument, EventModelType>({
  organization_id: { type: Schema.Types.ObjectId, required: true, ref: 'Organization' },
  name: { type: String, required: true, minlength: 1, maxlength: 100, trim: true },
  flyer_image_id: { type: String, required: false, default: null, trim: true },
  description: { type: String, required: true, minlength: 1, maxlength: 5000, default: '', trim: true },
  music_genres: { type: [String], enum: Object.values(MusicGenres), required: false, default: [] },
  ticketing_type: { type: String, enum: Object.values(TicketingType), required: false, default: TicketingType.NONE },
  third_party_ticketing_details: {
    type: {
      provider_name: { type: String, required: false, trim: true },
      event_id: { type: String, required: false, default: null, trim: true },
      event_page_url: { type: String, required: false, trim: true },
      min_price: { type: Number, required: false, default: null },
      max_price: { type: Number, required: false, default: null },
    },
    required: false,
    default: null,

  },
  event_times: {
    start_date: { type: Date, required: true },
    end_date: { type: Date, required: false, default: null },
    timezone: { type: String, required: true, trim: true },
  },
  status: { type: String, required: true, enum: Object.values(EventStatus), default: EventStatus.UNKNOWN },
  geo_area_name: { type: String, required: false, default: '', trim: true },
  location: { type: PhysicalLocationSchema, required: false, default: null },
  ticket_tiers: { type: [ticketTierSchema], default: [], required: false },
  ticket_transactions: { type: [ticketTransactionSchema], default: [], required: false },
  promo_codes: { type: [promoCodeSchema], default: [], required: false },
  lineup: { type: [lineupItemSchema], required: false, default: [] },
  web_links: { type: [String], required: false, default: [] },
  is_event_series: { type: Boolean, required: true, default: false },
  event_series_parent_id: { type: String, required: false, default: null },
  is_scrapped: { type: Boolean, required: true, default: false },
  created_by_id: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
  featured: { type: Boolean, required: false, default: false },
  primary_color: { type: String, required: false, default: '#000000' },
  is_event_series_parent: { type: Boolean, required: false, default: false },
    event_series_type: { type: String, enum: Object.values(EventSeriesType), required: false, default: EventSeriesType.NOT_SERIES },
    event_series_selections: { type: [Number], required: false, default: [] },
    emoji: { type: String, required: false, default: '🎯', trim: true },
    rsvps: { type: [Schema.Types.ObjectId], required: false, default: [], ref: 'User' },
}, { timestamps: true });

// Indexes for better query performance
eventSchema.index({ organization_id: 1 });
eventSchema.index({ status: 1 });
eventSchema.index({ 'event_times.start_date': 1 });

export const EventDocumentToDTO = (event: EventDocument): EventDTO => {
  return {
    id: event._id.toString(),
    organization_id: event.organization_id.toString(),
    name: event.name,
    flyer_image_id: event.flyer_image_id ?? undefined,
    description: event.description,
    music_genres: event.music_genres,
    ticketing_type: event.ticketing_type,
    third_party_ticketing_details: event.third_party_ticketing_details
      ? {
          provider_name: event.third_party_ticketing_details.provider_name,
          event_id: event.third_party_ticketing_details.event_id ?? undefined,
          event_page_url: event.third_party_ticketing_details.event_page_url,
          min_price: event.third_party_ticketing_details.min_price ?? undefined,
          max_price: event.third_party_ticketing_details.max_price ?? undefined,
        }
      : undefined,
    event_times: {
      start_date: event.event_times.start_date,
      end_date: event.event_times.end_date ?? undefined,
      timezone: event.event_times.timezone,
    },
    status: event.status,
    geo_area_name: event.geo_area_name,
    location: {
      id: event.location._id.toString(),
      name: event.location.name,
      address: event.location.address,
      city: event.location.city,
      state: event.location.state,
      zip_code: event.location.zip_code,
      coordinates: { latitude: event.location.coordinates.latitude, longitude: event.location.coordinates.longitude },
    },
    ticket_tiers: event.ticket_tiers?.map(t => ({
      id: t._id?.toString() ?? undefined,
      name: t.name,
      description: t.description,
      sold: t.sold,
      price: t.price,
      capacity: t.capacity,
      number_remaining: t.number_remaining,
      sales_window: t.sales_window
        ? {
            start_date: t.sales_window.start_date,
            end_date: t.sales_window.end_date,
            timezone: t.sales_window.timezone,
          }
        : undefined,
    })),
    ticket_transactions: event.ticket_transactions?.map(t => ({
      id: t._id.toString(),
      attendee_id: t.attendee_id.toString(),
      transaction_status: t.transaction_status,
      payment_provider: t.payment_provider,
      external_transaction_id: t.external_transaction_id,
      external_customer_id: t.external_customer_id,
      total_amount: t.total_amount,
      total_tax: t.total_tax,
      total_fee: t.total_fee,
      total_refunded: t.total_refunded,
      purchase_date: t.purchase_date,
      refund_date: t.refund_date,
      tickets: t.tickets.map(t => t.toString()),
    })),
    web_links: event.web_links,
    is_event_series: event.is_event_series,
    event_series_parent_id: (event.is_event_series_parent ? event._id.toString() : event.event_series_parent_id?.toString()) ?? undefined,
    is_scrapped: event.is_scrapped,
    created_by_id: event.created_by_id.toString(),
    featured: event.featured ?? false,
    primary_color: event.primary_color,
    is_event_series_parent: event.is_event_series_parent ?? false,
    event_series_type: event.event_series_type ?? EventSeriesType.NOT_SERIES,
    event_series_selections: event.event_series_selections ?? [],
    emoji: event.emoji ?? '🎯',
    rsvps: event.rsvps?.map(r => r.toString()) ?? [],
  };
};

export const EventDTOToEventDocument = (eventDTO: EventDTO): HydratedDocument<EventDocument> => {
  const doc = new EventModel({
    _id: toMongooseId(eventDTO.id),
    organization_id: toMongooseId(eventDTO.organization_id),
    name: eventDTO.name,
    flyer_image_id: eventDTO.flyer_image_id ?? null,
    description: eventDTO.description,
    music_genres: eventDTO.music_genres,
    ticketing_type: eventDTO.ticketing_type,
    third_party_ticketing_details: eventDTO.third_party_ticketing_details
      ? {
          provider_name: eventDTO.third_party_ticketing_details.provider_name,
          event_id: eventDTO.third_party_ticketing_details.event_id ?? null,
          event_page_url: eventDTO.third_party_ticketing_details.event_page_url,
          min_price: eventDTO.third_party_ticketing_details.min_price ?? null,
          max_price: eventDTO.third_party_ticketing_details.max_price ?? null,
        }
      : undefined,
    event_times: {
      start_date: eventDTO.event_times.start_date,
      end_date: eventDTO.event_times.end_date ?? null,
      timezone: eventDTO.event_times.timezone,
    },
    status: eventDTO.status,
    geo_area_name: eventDTO.geo_area_name,
    location: {
      id: toMongooseId(eventDTO.location.id),
      name: eventDTO.location.name,
      address: eventDTO.location.address,
      city: eventDTO.location.city,
      state: eventDTO.location.state,
      zip_code: eventDTO.location.zip_code,
      coordinates: {
        latitude: eventDTO.location.coordinates.latitude,
        longitude: eventDTO.location.coordinates.longitude,
      },
    },
    ticket_tiers: eventDTO.ticket_tiers?.map(t => ({
      _id: toMongooseId(t.id),
      name: t.name,
      description: t.description,
      sold: t.sold,
      price: t.price,
      capacity: t.capacity,
      number_remaining: t.number_remaining,
      sales_window: t.sales_window
        ? {
            start_date: t.sales_window.start_date,
            end_date: t.sales_window.end_date,
            timezone: t.sales_window.timezone,
          }
        : undefined,
    })),
    lineup: eventDTO.lineup?.map(l => ({
      _id: toMongooseId(l.id),
      name: l.name,
      lineup_type: l.lineup_type,
      photo_id: l.photo_id ?? null,
      index: l.index,
    })),
    ticket_transactions: eventDTO.ticket_transactions?.map(t => ({
      _id: toMongooseId(t.id),
      attendee_id: toMongooseId(t.attendee_id),
      transaction_status: t.transaction_status,
      payment_provider: t.payment_provider,
      external_transaction_id: t.external_transaction_id,
      external_customer_id: t.external_customer_id,
      total_amount: t.total_amount,
      total_tax: t.total_tax,
      total_fee: t.total_fee,
      total_refunded: t.total_refunded,
      purchase_date: t.purchase_date,
      refund_date: t.refund_date,
      tickets: t.tickets.map(t => toMongooseId(t)),
    })),
    web_links: eventDTO.web_links,
    is_event_series: eventDTO.is_event_series,
    event_series_parent_id: eventDTO.event_series_parent_id ? toMongooseId(eventDTO.event_series_parent_id) : null,
    is_scrapped: eventDTO.is_scrapped,
    created_by_id: toMongooseId(eventDTO.created_by_id),
    featured: eventDTO.featured ?? false,
    primary_color: eventDTO.primary_color,
    is_event_series_parent: eventDTO.is_event_series_parent ?? false,
    event_series_type: eventDTO.event_series_type ?? EventSeriesType.NOT_SERIES,
    event_series_selections: eventDTO.event_series_selections ?? [],
    emoji: eventDTO.emoji ?? '🎯',
    rsvps: eventDTO.rsvps?.map(r => toMongooseId(r)) ?? [],
  });
  return doc;
};

export const EventModel = createModel<EventDocument>('Event', eventSchema); 