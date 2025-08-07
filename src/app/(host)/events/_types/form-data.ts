import z from "zod";
import { sanitizeText } from "@/lib/text-sanitization";

// Define the coordinates schema
const coordinatesSchema = z.object({
  latitude: z.number().min(-90).max(90, { message: "Latitude must be between -90 and 90" }),
  longitude: z.number().min(-180).max(180, { message: "Longitude must be between -180 and 180" }),
});

// Define the location schema to match PhysicalLocation interface
export const locationSchema = z.object({
  id: z.string().optional(),
  name: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip_code: z.string().optional(),
  coordinates: coordinatesSchema.optional(),
});

import { PhysicalLocation } from '@/dal/dto/physical-location.dto';

export const formSchema = z.object({
  id: z.string().optional(),
  eventName: z.string()
    .min(1, { message: "Event name is required" })
    .max(100, { message: "Event name must be less than 100 characters" })
    .transform(sanitizeText),
  eventDate: z.date().optional().refine(
    (date) => !date || date.getTime() > new Date().getTime(),
    { message: "Event date must be in the future" }
  ),
  location: z.custom<PhysicalLocation>(
    (val): val is PhysicalLocation => !!val && typeof val === 'object' && 'coordinates' in val && val.coordinates !== null
    , { message: "Location is required" }),
  eventDescription: z.string()
    .min(1, { message: "Event description is required" })
    .max(5000, { message: "Event description must be less than 5000 characters" })
    .transform(sanitizeText),
  flyerImageId: z.string()
    .min(1, { message: "Flyer image is required" }),
  recurrence_type: z.enum(['one-time', 'weekly', 'monthly']).optional(),
  recurrence_weekdays: z.array(z.number()).optional(),
  recurrence_month_days: z.array(z.number()).optional(),
  primaryColor: z.string()
    .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, { message: "Primary color must be a valid hex code" }),
  thirdPartyTicketUrl: z.string()
    .optional(),
  ticket_provider: z.enum(['vently', 'third_party'], { message: "Ticket provider is required" }),
}).superRefine((data, ctx) => {
  if (data.ticket_provider === 'third_party' && !data.thirdPartyTicketUrl) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Third party ticket URL is required",
    });
  }

  if (data.ticket_provider === 'third_party' && data.thirdPartyTicketUrl) {
    const url = new URL(data.thirdPartyTicketUrl!);
    if (!['http:', 'https:'].includes(url.protocol)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Third party ticket URL must start with http:// or https://",
        path: ['thirdPartyTicketUrl'],
      });
    }
  }

  if (data.recurrence_type === 'weekly') {
    if (!Array.isArray(data.recurrence_weekdays) || data.recurrence_weekdays.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "At least one weekday must be selected for weekly recurrence",
        path: ['recurrence_weekdays'],
      });
    }
  }

  if (data.recurrence_type === 'monthly') {
    if (!Array.isArray(data.recurrence_month_days) || data.recurrence_month_days.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "At least one day must be selected for monthly recurrence",
        path: ['recurrence_month_days'],
      });
    }
  }
});

export type FormData = z.infer<typeof formSchema>;