import z from "zod";
import { sanitizeText } from "@/lib/text-sanitization";

// Define the coordinates schema
const coordinatesSchema = z.object({
    latitude: z.number().min(-90).max(90, { message: "Latitude must be between -90 and 90" }),
    longitude: z.number().min(-180).max(180, { message: "Longitude must be between -180 and 180" }),
});

// Define the location schema to match PhysicalLocation interface
const locationSchema = z.object({
    id: z.string().optional(),
    name: z.string().optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    zip_code: z.string().optional(),
    coordinates: coordinatesSchema.optional(), // Required field
});

import { PhysicalLocation } from '@/dal/dto/physical-location.dto';

export const formSchema = z.object({
    id: z.string().optional(),
    eventName: z.string()
        .min(1, { message: "Event name is required" })
        .max(50, { message: "Event name must be less than 50 characters" })
        .transform(sanitizeText),
    eventDate: z.date()
        .refine(
            date => date > new Date(),
            { message: "Event date must be in the future" }
        ),
    startTime: z.date(),
    endTime: z.date().optional(),
    location: z.custom<PhysicalLocation>(
        (val): val is PhysicalLocation => !!val && typeof val === 'object' && 'coordinates' in val && val.coordinates !== null
    , { message: "Location is required" }),
    eventDescription: z.string()
        .min(1, { message: "Event description is required" })
        .max(5000, { message: "Event description must be less than 500 characters" })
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
    // 1. Location validation
    if (!data.location || !data.location.address || data.location.address.trim() === "") {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Select a valid address from the dropdown",
            path: ["location"],
        });
    }

    // 2. Event date must be today or in the future
    if (!data.eventDate) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Event date must be today or in the future",
            path: ["eventDate"],
        });
    } else {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const selectedDate = new Date(data.eventDate);
        selectedDate.setHours(0, 0, 0, 0);
        if (selectedDate < today) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Event date must be today or in the future",
                path: ["eventDate"],
            });
        }
    }

    // 3. Start time must be in the future
    if (!data.startTime) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Start time must be in the future",
            path: ["startTime"],
        });
    } else {
        const now = new Date();
        const startDateTime = new Date(data.eventDate);
        startDateTime.setHours(data.startTime.getHours(), data.startTime.getMinutes(), 0, 0);
        if (startDateTime <= now) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Start time must be in the future",
                path: ["startTime"],
            });
        }
    }
});

export type FormData = z.infer<typeof formSchema>;