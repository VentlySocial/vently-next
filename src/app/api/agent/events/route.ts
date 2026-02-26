import 'server-only';

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { config } from '@/configs/config';
import { eventService } from '@/dal/services/event-service';
import {
  EventDTO,
  EventStatus,
  EventSeriesType,
  TicketingType,
} from '@/dal/dto/event.dto';
import { PhysicalLocation } from '@/dal/dto/physical-location.dto';
import { sanitizeForDatabase } from '@/lib/text-sanitization';
import { logger } from '@/lib/logger';
import { selectEmoji } from '@/infrastructure/openai/emoji-gen';

const action = 'agent-events-upload';

const coordinatesSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

const locationSchema = z.object({
  name: z.string().max(50).optional(),
  address: z.string().max(100).optional(),
  city: z.string().max(50).optional(),
  state: z.string().max(50).optional(),
  zip_code: z.string().max(10).optional(),
  coordinates: coordinatesSchema,
});

const createEventBodySchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().min(1).max(5000),
  start_date: z.string().refine((s) => !isNaN(Date.parse(s)), { message: 'Invalid date (use ISO 8601 or parseable date string)' }),
  timezone: z.string().max(50).optional().default('America/Los_Angeles'),
  location: locationSchema,
  organization_id: z.string().min(1),
  created_by_id: z.string().min(1),
  ticket_page_url: z.string().url().optional(),
  status: z.enum(['draft', 'active']).optional().default('draft'),
  geo_area_name: z.string().max(100).optional().default('San Francisco'),
  emoji: z.string().max(10).optional(),
  primary_color: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/).optional().default('#000000'),
});

export type AgentCreateEventBody = z.infer<typeof createEventBodySchema>;

function validateAgentApiKey(request: NextRequest): boolean {
  const apiKey = config.agent.apiKey;
  if (!apiKey) return true;
  const headerKey = request.headers.get('x-api-key') ?? request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  return !!headerKey && headerKey === apiKey;
}

export async function POST(request: NextRequest) {
  try {
    if (!validateAgentApiKey(request)) {
      logger.api.warn('Agent events API: missing or invalid API key', { action });
      return NextResponse.json(
        { error: 'Unauthorized', message: 'Missing or invalid X-API-Key or Authorization header' },
        { status: 401 }
      );
    }

    const raw = await request.json();
    const parseResult = createEventBodySchema.safeParse(raw);

    if (!parseResult.success) {
      const message = parseResult.error.flatten().fieldErrors as Record<string, string[] | undefined>;
      logger.api.debug('Agent events API: validation failed', { action }, { errors: message });
      return NextResponse.json(
        { error: 'Validation failed', details: message },
        { status: 400 }
      );
    }

    const body = parseResult.data;
    const startDate = new Date(body.start_date);
    if (startDate.getTime() < Date.now()) {
      return NextResponse.json(
        { error: 'Validation failed', details: { start_date: ['Event start date must be in the future'] } },
        { status: 400 }
      );
    }

    const location: PhysicalLocation = {
      name: body.location.name ? sanitizeForDatabase(body.location.name, 50) : 'Venue',
      address: body.location.address ? sanitizeForDatabase(body.location.address, 100) : undefined,
      city: body.location.city ? sanitizeForDatabase(body.location.city, 50) : undefined,
      state: body.location.state ? sanitizeForDatabase(body.location.state, 50) : undefined,
      zip_code: body.location.zip_code ? sanitizeForDatabase(body.location.zip_code, 10) : undefined,
      coordinates: body.location.coordinates,
    };

    // Same logic as submit-event: emoji from AI by event name, with optional override
    const emoji = body.emoji ?? (await selectEmoji(body.name)) ?? '🎯';

    const eventData: EventDTO = {
      organization_id: body.organization_id,
      name: sanitizeForDatabase(body.name, 100),
      flyer_image_id: null,
      description: sanitizeForDatabase(body.description, 5000),
      music_genres: [],
      event_times: {
        start_date: startDate,
        timezone: body.timezone,
      },
      status: body.status === 'active' ? EventStatus.ACTIVE : EventStatus.DRAFT,
      geo_area_name: sanitizeForDatabase(body.geo_area_name, 100),
      location,
      ticket_tiers: [],
      lineup: [],
      ticket_transactions: [],
      promo_codes: [],
      web_links: [],
      is_event_series: false,
      is_event_series_parent: false,
      event_series_parent_id: undefined,
      is_scrapped: false,
      created_by_id: body.created_by_id,
      featured: !body.ticket_page_url,
      primary_color: body.primary_color,
      event_series_type: EventSeriesType.NOT_SERIES,
      event_series_selections: [],
      emoji,
    };

    if (body.ticket_page_url) {
      eventData.ticketing_type = TicketingType.THIRD_PARTY;
      eventData.third_party_ticketing_details = {
        event_page_url: body.ticket_page_url,
      };
    } else {
      eventData.ticketing_type = TicketingType.FIRST_PARTY;
      eventData.ticket_tiers = [
        { name: 'General Admission', description: 'General Admission', price: 0, capacity: 0, sold: 0 },
      ];
    }

    const event = await eventService.createEvent(eventData);

    logger.api.info('Event created via agent API', { action }, { eventId: event.id, organizationId: body.organization_id });
    return NextResponse.json({
      success: true,
      event: {
        id: event.id,
        name: event.name,
        status: event.status,
        start_date: event.event_times.start_date,
        organization_id: event.organization_id,
      },
    });
  } catch (err) {
    logger.api.error('Agent events API error', { action }, {
      error: err instanceof Error ? err.message : String(err),
    });
    return NextResponse.json(
      { error: 'Internal Server Error', message: 'Failed to create event' },
      { status: 500 }
    );
  }
}
