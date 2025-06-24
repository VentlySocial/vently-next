import mongoose, { Schema, Document } from 'mongoose';
import { createModel } from './index';
import { PhysicalLocation } from '@/dal/dto/physical-location.dto';
import { v4 as uuidv4, validate as uuidValidate } from 'uuid';
import { EventDTO, EventStatus, MusicGenres, TicketingType, LineupEntry, LineupEntryType, TicketTier, PromoCode, TicketTransaction, TicketTransactionStatus, PaymentProvider } from '@/dal/dto/event.dto';

export interface TicketTransactionDocument {
  id: string;
  user_id: mongoose.Types.ObjectId;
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
  tickets: mongoose.Types.ObjectId[];
}



export interface TicketTierDocument {
  id: string;
  name: string;
  description: string;
  sold: number;
  price: number;
  capacity: number;
  number_remaining: number;
}

export interface EventDocument extends Document {
  _id: mongoose.Types.ObjectId;
  organization_id: mongoose.Types.ObjectId;
  name: string;
  flyer_image_id: string | null;
  description: string;
  music_genres: MusicGenres[];
  ticketing_type: TicketingType;
  third_party_ticketing_details: {
    provider_name: string;
    event_id: string | null;
    event_page_url: string;
    min_price: number | null;
    max_price: number | null;
  } | null;
  event_times: {
    start_date: Date;
    end_date: Date | null;
    timezone: string;
  };
  status: EventStatus;
  geo_area_name: string;
  location: PhysicalLocation;
  ticket_tiers: TicketTier[];
  ticket_transactions: TicketTransactionDocument[];
  promo_codes: PromoCode[];
  lineup: LineupEntry[];
  web_links: string[];
  is_event_series: boolean;
  event_series_parent_id: string | null;
  is_scrapped: boolean;
  created_by_id: mongoose.Types.ObjectId;
}

const lineupItemSchema = new Schema<LineupEntry>({
  id: {
    type: String,
    required: true,
    default: () => uuidv4(),
    validate: {
      validator: (v: string) => uuidValidate(v),
      message: 'ID must be made with v4 from uuid',
    },
  },
  name: {
    type: String,
    required: true,
  },
  lineup_type: {
    type: String,
    enum: Object.values(LineupEntryType),
    required: true,
  },
  photo_id: {
    type: String,
    required: false,
  },
  index: {
    type: Number,
    required: false,
  }
}, { _id: false });

const promoCodeSchema = new Schema<PromoCode>({
  id: { type: String, required: true },
  code: { type: String, required: true },
  discount_type: { type: String, enum: ['percentage', 'fixed_amount'], required: true },
  discount_value: { type: Number, required: true },
  max_uses: { type: Number, required: false },
  applicable_ticket_tier_ids: { type: [String], required: false },
  uses: { type: Number, required: true, default: 0 },
  begins_at: { type: Date, required: false },
  expires_at: { type: Date, required: false },
}, { _id: false });

const ticketTransactionSchema = new Schema<TicketTransactionDocument>({
  user_id: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
  transaction_status: { type: String, enum: Object.values(TicketTransactionStatus), required: true },
  payment_provider: { type: String, enum: Object.values(PaymentProvider), required: true },
  external_transaction_id: { type: String, required: true },
  external_customer_id: { type: String, required: true },
  total_amount: { type: Number, required: true },
  total_tax: { type: Number, required: true },
  total_fee: { type: Number, required: true },
  total_refunded: { type: Number, required: false },
  purchase_date: { type: Date, required: true },
  refund_date: { type: Date, required: false },
  tickets: { type: [mongoose.Schema.Types.ObjectId], required: true, ref: 'Ticket' }
});

const eventSchema = new Schema<EventDocument>({
  organization_id: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Organization',
  },
  name: {
    type: String,
    required: true,
    min_length: 1,
    max_length: 50,
  },
  flyer_image_id: {
    type: String,
    required: false,
    default: null,
  },
  description: {
    type: String,
    required: true,
    min_length: 1,
    max_length: 500,
    default: "",
  },
  music_genres: {
    type: [String],
    enum: Object.values(MusicGenres),
    required: false,
    default: [],
  },
  ticketing_type: {
    type: String,
    enum: Object.values(TicketingType),
    required: false,
    default: TicketingType.NONE,
  },
  third_party_ticketing_details: {
    provider_name: {
      type: String,
      required: true,
    },
    event_id: {
      type: String,
      required: false,
      default: null,
    },
    event_page_url: {
      type: String,
      required: true,
    },
    min_price: {
      type: Number,
      required: false,
      default: null,
    },
    max_price: {
      type: Number,
      required: false,
      default: null,
    },
  },
  event_times: {
    start_date: {
      type: Date,
      required: true,
    },
    end_date: {
      type: Date,
      required: false,
      default: null,
    },
    timezone: {
      type: String,
      required: true,
    },
  },
  status: {
    type: String,
    required: true,
    enum: Object.values(EventStatus),
    default: EventStatus.UNKNOWN,
  },
  geo_area_name: {
    type: String,
    required: false,
    default: "",
  },
  location: {
    address: {
      type: String,
      required: true,
    },
    city: {
      type: String,
      required: true,
    },
    state: {
      type: String,
      required: true,
    },
    zip_code: {
      type: String,
      required: true,
    },
    coordinates: {
      latitude: {
        type: Number,
        required: true,
      },
      longitude: {
        type: Number,
        required: true,
      },
    },
  },
  ticket_tiers: {
    type: [{
      _id: false,
      id: {
        type: String,
        required: true,
        default: () => uuidv4(),
        validate: {
          validator: (v: string) => uuidValidate(v),
          message: 'ID must be made with v4 from uuid',
        },
      },
      name: {
        type: String,
        required: false,
        minlength: 0,
        maxlength: 50,
        default: "",
      },
      description: {
        type: String,
        required: false,
        minlength: 0,
        maxlength: 500,
        default: "",
      },
      sold: {
        type: Number,
        required: true,
        default: 0,
        min: 0,
      },
      price: {
        type: Number,
        required: false,
        default: null,
        min: 0,
      },
      capacity: {
        type: Number,
        required: false,
        default: null,
        min: 0,
      },
      number_remaining: {
        type: Number,
        required: false,
        default: null,
        min: 0,
      },
      sales_window: {
        date: {
          type: Date,
          required: true,
        },
        duration: {
          type: Number,
          required: true,
        },
        timezone: {
          type: String,
          required: true,
        },
      },
    }],
    default: [],
    required: false,
  },
  ticket_transactions: {
    type: [ticketTransactionSchema],
    default: [],
    required: false,
  },
  promo_codes: {
    type: [promoCodeSchema],
    default: [],
    required: false,
  },
  lineup: {
    type: [lineupItemSchema],
    default: [],
    required: false,
  },
  web_links: {
    type: [String],
    required: false,
    default: [],
  },
  is_event_series: {
    type: Boolean,
    required: true,
    default: false,
  },
  event_series_parent_id: {
    type: String,
    required: false,
    default: null,
  },
  is_scrapped: {
    type: Boolean,
    required: true,
    default: false,
  },
  created_by_id: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  }
}, {
  timestamps: true,
});

// Add indexes
//Will need to get all events for a community and then filter by status, then filter by end date and sort by start date
eventSchema.index({ "organization_id":1 });

export const EventDTOToEventDocument = (eventDTO: Partial<EventDTO>): EventDocument => {
  const eventDocument: EventDocument = new EventModel();

  if (eventDTO.id !== undefined) {
    eventDocument._id = new mongoose.Types.ObjectId(eventDTO.id);
  }

  if (eventDTO.organization_id !== undefined) {
    eventDocument.organization_id = new mongoose.Types.ObjectId(eventDTO.organization_id);
  }
  if (eventDTO.name !== undefined) {
    eventDocument.name = eventDTO.name;
  }
  if (eventDTO.flyer_image_id !== undefined) {
    eventDocument.flyer_image_id = eventDTO.flyer_image_id;
  }
  if (eventDTO.description !== undefined) {
    eventDocument.description = eventDTO.description;
  }
  if (eventDTO.music_genres !== undefined) {
    eventDocument.music_genres = eventDTO.music_genres;
  }
  if (eventDTO.ticketing_type !== undefined) {
    eventDocument.ticketing_type = eventDTO.ticketing_type;
  }
  if (eventDTO.third_party_ticketing_details !== undefined) {
    eventDocument.third_party_ticketing_details = {
      provider_name: eventDTO.third_party_ticketing_details.provider_name,
      event_id: eventDTO.third_party_ticketing_details.event_id ?? null,
      event_page_url: eventDTO.third_party_ticketing_details.event_page_url,
      min_price: eventDTO.third_party_ticketing_details.min_price ?? null,
      max_price: eventDTO.third_party_ticketing_details.max_price ?? null,
    };
  }
  if (eventDTO.event_times !== undefined) {
    eventDocument.event_times = {
      start_date: eventDTO.event_times.start_date,
      end_date: eventDTO.event_times.end_date ?? null,
      timezone: eventDTO.event_times.timezone,
    };
  }
  if (eventDTO.status !== undefined) {
    eventDocument.status = eventDTO.status;
  }
  if (eventDTO.geo_area_name !== undefined) {
    eventDocument.geo_area_name = eventDTO.geo_area_name;
  }
  if (eventDTO.location !== undefined) {
    eventDocument.location = {
      name: eventDTO.location.name,
      address: eventDTO.location.address,
      city: eventDTO.location.city,
      state: eventDTO.location.state,
      zip_code: eventDTO.location.zip_code,
      coordinates: {
        latitude: eventDTO.location.coordinates.latitude,
        longitude: eventDTO.location.coordinates.longitude,
      },
    };
  }
  if (eventDTO.ticket_tiers !== undefined) {
    eventDocument.ticket_tiers = eventDTO.ticket_tiers;
  }
  if (eventDTO.lineup !== undefined) {
    eventDocument.lineup = eventDTO.lineup;
  }
  if (eventDTO.ticket_transactions !== undefined) {
      eventDocument.ticket_transactions = eventDTO.ticket_transactions.map((t): TicketTransactionDocument => ({
        id: t.id,
        user_id: new mongoose.Types.ObjectId(t.user_id),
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
        tickets: t.tickets.map((ticket) => new mongoose.Types.ObjectId(ticket))
    }));
  }
  if (eventDTO.promo_codes !== undefined) {
    eventDocument.promo_codes = eventDTO.promo_codes;
  }
  if (eventDTO.web_links !== undefined) {
    eventDocument.web_links = eventDTO.web_links;
  }
  if (eventDTO.is_event_series !== undefined) {
    eventDocument.is_event_series = eventDTO.is_event_series;
  }
  if (eventDTO.event_series_parent_id !== undefined) {
    eventDocument.event_series_parent_id = eventDTO.event_series_parent_id;
  }
  if (eventDTO.is_scrapped !== undefined) {
    eventDocument.is_scrapped = eventDTO.is_scrapped;
  }
  if (eventDTO.created_by_id !== undefined) {
    eventDocument.created_by_id = new mongoose.Types.ObjectId(eventDTO.created_by_id);
  }

  return eventDocument;
};


export const EventDocumentToDTO = (event: EventDocument): EventDTO => {
  const eventDTO: EventDTO = {
      id: event._id.toString(),
      organization_id: event.organization_id.toString(),
      name: event.name,
      flyer_image_id: event.flyer_image_id ?? undefined,
      description: event.description,
      music_genres: event.music_genres,
      ticketing_type: event.ticketing_type,
      third_party_ticketing_details: event.third_party_ticketing_details ? {
        provider_name: event.third_party_ticketing_details.provider_name,
        event_id: event.third_party_ticketing_details.event_id ?? undefined,
        event_page_url: event.third_party_ticketing_details.event_page_url,
        min_price: event.third_party_ticketing_details.min_price ?? undefined,
        max_price: event.third_party_ticketing_details.max_price ?? undefined,
      } : undefined,
      event_times: {
        start_date: event.event_times.start_date,
        end_date: event.event_times.end_date ?? undefined,
        timezone: event.event_times.timezone,
      },
      status: event.status,
      geo_area_name: event.geo_area_name,
      location: {
        name: event.location.name,
        address: event.location.address,
        city: event.location.city,
        state: event.location.state,
        zip_code: event.location.zip_code,
        coordinates: {
          latitude: event.location.coordinates.latitude,
          longitude: event.location.coordinates.longitude,
        },
      },
      ticket_tiers: event.ticket_tiers,
      lineup: event.lineup,
      ticket_transactions: event.ticket_transactions.map((t): TicketTransaction => ({
        id: t.id,
        user_id: t.user_id.toString(),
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
        tickets: t.tickets.map((ticket) => ticket.toString())
      })),
      promo_codes: event.promo_codes,
      web_links: event.web_links,
      is_event_series: event.is_event_series,
      event_series_parent_id: event.event_series_parent_id ?? undefined,
      is_scrapped: event.is_scrapped,
      created_by_id: event.created_by_id.toString(),
  };
  return eventDTO;
};

// Create and export the model
export const EventModel = createModel<EventDocument, mongoose.Model<EventDocument>>('Event', eventSchema); 