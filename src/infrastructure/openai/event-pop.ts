import 'server-only'

import OpenAI from "openai";
import { config } from "@/configs/config";
import z from 'zod';
import { MusicGenres } from '@/dal/dto/event.dto';
import { zodResponseFormat } from 'openai/helpers/zod';

const EventDetails = z.object({
    name: z.string(),
    genres: z.nativeEnum(MusicGenres),
    start_date: z.string(),
    start_time: z.string(),
    venue_name: z.string(),
    image_url: z.string()
});

export async function generateEventPop(uri: string): Promise<z.infer<typeof EventDetails> | null> {

    const html = await fetch(uri, { headers: { 'User-Agent': 'Mozilla/5.0' } }).then(res => res.text());

    const client = new OpenAI({ apiKey: config.openai.key });

    const response = await client.chat.completions.create({
        model: "gpt-4o-search-preview",
        web_search_options: {},
        messages: [
            { role: "system", content: "You are a helpful assistant that generates event information from ticketing websites." },
            { role: "user", content: `Parse the event details (name, genres, event date and time, venue name / location, image url) from this event website's HTML: """${html}"""` }
        ],
        response_format: zodResponseFormat(EventDetails, "event_details"),
    });

    console.log(response.choices[0].message.content);

    if (response.choices[0].message.content) {
        const parsed = EventDetails.parse(JSON.parse(response.choices[0].message.content));
        return parsed;
    }

    return null;
}

