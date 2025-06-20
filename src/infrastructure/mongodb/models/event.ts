import mongoose, { Schema, Document } from 'mongoose';
import { createModel } from './index';
import { Location } from './location';
import { TicketTier, Sale } from './ticket-sale';
import { v4 as uuidv4, validate as uuidValidate } from 'uuid';
import { EventDTO, EventStatus, MusicGenres, TicketingType } from '@/dal/dto/event.dto';
import { TicketSaleStatus } from '@/dal/dto/ticket-sale.dto';
import { LineupDTO } from '@/dal/dto/lineup.dto';

export interface EventDocument extends Document {
  community_id: mongoose.Types.ObjectId;
  name: string;
  image_url: string | null;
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
  location: Location;
  ticket_tiers: TicketTier[];
  sales: Sale[];
  lineup: LineupDTO[];
  web_links: string[];
  is_event_series: boolean;
  event_series_parent_id: string | null;
  is_scrapped: boolean;
  created_by_id: mongoose.Types.ObjectId;
}

const lineupItemSchema = new Schema<LineupDTO>({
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
  imageUrl: {
    type: String,
    required: true,
  },
  set_time: {
    type: Date,
    required: false,
  },
  set_duration: {
    type: Number,
    required: false,
  }
}, { _id: false });

const eventSchema = new Schema<EventDocument>({
  community_id: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Community',
  },
  name: { 
    type: String,
    required: true,
    min_length: 1,
    max_length: 50,
  },
  image_url: {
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
    enum: EventStatus,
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
  sales: [{
    ticket_sale_id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'TicketSale',
    },
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    status: {
      type: String,
      required: true,
      enum: TicketSaleStatus,
    },
    ticket_tier_id: {
      type: String,
      required: true,
    },
  }],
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
eventSchema.index({ 
  community_id: 1, 
  status: 1, 
  'event_times.end_date': -1,
  'event_times.start_date': 1 
});

eventSchema.index({
  name: 'text',
  description: 'text',
});

// to ensure ticket_tier.id uniqueness while allowing for empty ticket_tiers array
eventSchema.index({ 
  'ticket_tiers.id': 1 
}, { 
  unique: true,
  partialFilterExpression: { 
    'ticket_tiers': { $exists: true, $ne: [] }  // Only apply when ticket_tiers exists and is not empty
  }
});

// to ensure lineup.id uniqueness while allowing for empty lineup array
eventSchema.index({ 
  'lineup.id': 1 
}, { 
  unique: true,
  partialFilterExpression: { 
    'lineup': { $exists: true, $ne: [] }
  }
});


export const EventDocumentToDTO = (event: EventDocument): EventDTO => {
  return {
      id: event.id,
      community_id: event.community_id.toString(),
      name: event.name,
      image_url: event.image_url ?? undefined,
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
        address: event.location.address,
        city: event.location.city,
        state: event.location.state,
        zip_code: event.location.zip_code,
        coordinates: event.location.coordinates,
      },
      ticket_tiers: event.ticket_tiers,
      lineup: event.lineup,
      sales: event.sales.map(sale => ({
          ticket_sale_id: sale.ticket_sale_id.toString(),
          user_id: sale.user_id.toString(),
          status: sale.status,
          ticket_tier_id: sale.ticket_tier_id,
      })),
      web_links: event.web_links,
      is_event_series: event.is_event_series,
      event_series_parent_id: event.event_series_parent_id ?? undefined,
      is_scrapped: event.is_scrapped,
      created_by_id: event.created_by_id.toString(),
  };
};

// Create and export the model
export const Event = createModel<EventDocument, mongoose.Model<EventDocument>>('Event', eventSchema); 