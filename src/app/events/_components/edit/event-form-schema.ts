import { z } from "zod";
import { sanitizeText } from "@/lib/text-sanitization";

// Wrapper functions for Zod transforms
const sanitizeEventName = (text: string) => sanitizeText(text);
const sanitizeEventDescription = (text: string) => sanitizeText(text);
const sanitizeTimezone = (text: string) => sanitizeText(text);
const sanitizeAddress = (text: string) => sanitizeText(text);

export const formSchema = z.object({
    eventName: z.string()
        .min(1, { message: "Event name is required" })
        .max(50, { message: "Event name must be less than 50 characters" })
        .transform(sanitizeEventName),
    eventDate: z.date(),
    eventStartTime: z.date(),
    eventEndTime: z.date().optional().nullable(),
    timezone: z.string().transform(sanitizeTimezone),
    address: z.string().transform(sanitizeAddress),
    latitude: z.number(),
    longitude: z.number(),
    eventDescription: z.string()
        .min(1, { message: "Event description is required" })
        .max(500, { message: "Event description must be less than 500 characters" })
        .transform(sanitizeEventDescription),
}).superRefine((data, ctx) => {
    // 1. Address and coordinates must be valid
    if (!data.address || data.address.trim() === "" || (data.latitude === 360 && data.longitude === 360)) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Select a valid address from the dropdown",
            path: ["address"],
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
        console.log("data.eventDate", data.eventDate)
        const today = new Date();
        console.log("today", today)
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
    if (!data.eventStartTime) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Start time must be in the future",
            path: ["eventStartTime"],
        });
    } else {
        const now = new Date();
        const startDateTime = new Date(data.eventDate);
        startDateTime.setHours(data.eventStartTime.getHours(), data.eventStartTime.getMinutes(), 0, 0);
        if (startDateTime <= now) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Start time must be in the future",
                path: ["eventStartTime"],
            });
        }
    }
});

export type EventFormShape = z.infer<typeof formSchema>;