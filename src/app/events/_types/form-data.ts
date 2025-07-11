import z from "zod";
import { sanitizeText } from "@/lib/text-sanitization";

export const formSchema = z.object({
    id: z.string().optional(),
    eventName: z.string()
        .min(1, { message: "Event name is required" })
        .max(50, { message: "Event name must be less than 50 characters" })
        .transform(sanitizeText),
    eventDate: z.date(),
    startTime: z.date(),
    endTime: z.date().optional(),
    location: z.object({
        name: z.string().optional().transform(sanitizeText),
        address: z.string().optional().transform(sanitizeText),
        city: z.string().optional().transform(sanitizeText),
        state: z.string().max(2).optional().transform(sanitizeText),
        zip_code: z.string().max(5).optional().transform(sanitizeText),
        coordinates: z.object({
            latitude: z.number().min(-90).max(90),
            longitude: z.number().min(-180).max(180),
        }),
    }).optional(),
    eventDescription: z.string()
        .min(1, { message: "Event description is required" })
        .max(500, { message: "Event description must be less than 500 characters" })
        .transform(sanitizeText),
    flyerImageId: z.string(),
});

export type FormData = z.infer<typeof formSchema>;