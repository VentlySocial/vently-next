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
    location: z.any(),
    eventDescription: z.string()
        .min(1, { message: "Event description is required" })
        .max(500, { message: "Event description must be less than 500 characters" })
        .transform(sanitizeText),
    flyerImageId: z.string(),
    primaryColor: z.string()
        .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, { message: "Primary color must be a valid hex code" }),
    thirdPartyTicketUrl: z.string()
        .url({ message: "Ticket URL must be a valid web address (https://...)" })
        .refine(
            url => /^https?:\/\//.test(url),
            { message: "Ticket URL must start with http:// or https://" }
        ),
});

export type FormData = z.infer<typeof formSchema>;