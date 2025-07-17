import z from "zod";
import { sanitizeText } from "@/lib/text-sanitization";

import { PhysicalLocation } from '@/dal/dto/physical-location.dto';

export const formSchema = z.object({
    id: z.string().optional(),
    eventName: z.string()
        .min(1, { message: "Event name is required" })
        .max(50, { message: "Event name must be less than 50 characters" })
        .transform(sanitizeText),
    eventDate: z.date(),
    startTime: z.date(),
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
        const eventDateTime = new Date(
            data.eventDate.getFullYear(),
            data.eventDate.getMonth(),
            data.eventDate.getDate(),
            data.startTime.getHours(),
            data.startTime.getMinutes(),
            data.startTime.getSeconds(),
            data.startTime.getMilliseconds()
        );
        if (eventDateTime < new Date()) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Event date must be in the future",
                path: ["eventDate", "startTime"]
            });
        }
    }
});

export type FormData = z.infer<typeof formSchema>;