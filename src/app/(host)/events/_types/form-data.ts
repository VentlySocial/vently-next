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
    coordinates: coordinatesSchema.optional(), // Required field
});

import { PhysicalLocation } from '@/dal/dto/physical-location.dto';
import { createTZDate, TIMEZONES } from "@/lib/tz-date";

export const formSchema = z.object({
    id: z.string().optional(),
    eventName: z.string()
        .min(1, { message: "Event name is required" })
        .max(50, { message: "Event name must be less than 50 characters" })
        .transform(sanitizeText),
    eventDate: z.date(),
    startTime: z.date(),
    timezone: z.string().refine(
        (val) => Object.values(TIMEZONES).includes(val as string),
        { message: "Invalid timezone" }
    ),
    endTime: z.date().optional(),
    location: z.custom<PhysicalLocation>(
        (val): val is PhysicalLocation => !!val && typeof val === 'object' && 'coordinates' in val && val.coordinates !== null
    , { message: "Location is required" }),
    eventDescription: z.string()
        .min(1, { message: "Event description is required" })
        .max(5000, { message: "Event description must be less than 5000 characters" })
        .transform(sanitizeText),
    flyerImageId: z.string()
        .min(1, { message: "Flyer image is required" }),
    primaryColor: z.string()
        .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, { message: "Primary color must be a valid hex code" }),
    thirdPartyTicketUrl: z.string()
        .url({ message: "Ticket URL must be a valid web address (https://...)" })
        .refine(
            url => /^https?:\/\//.test(url),
            { message: "Ticket URL must start with http:// or https://" }
        ),
}).superRefine((data, ctx) => {
    // Combine eventDate and startTime into a single Date object
    if (data.eventDate && data.startTime) {
        const eventDateTime = createTZDate(new Date(
            data.eventDate.getFullYear(),
            data.eventDate.getMonth(),
            data.eventDate.getDate(),
            data.startTime.getHours(),
            data.startTime.getMinutes()
        ), data.timezone);
        if (eventDateTime.diff(createTZDate(new Date(), data.timezone)) < 0) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Event date must be in the future",
                path: ["eventDate", "startTime"]
            });
        }

        if (data.endTime) {
        const endDateTime = createTZDate(new Date(
            data.eventDate.getFullYear(),
            data.eventDate.getMonth(),
            data.eventDate.getDate(),
            data.endTime?.getHours() || 0,
            data.endTime?.getMinutes() || 0,
        ), data.timezone);

        if (endDateTime.diff(eventDateTime) < 0) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                    message: "End time must be after start time",
                    path: ["endTime"]
                });
            }
        }
    }
});

export type FormData = z.infer<typeof formSchema>;