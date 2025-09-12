import 'server-only'

import OpenAI from "openai";
import { config } from "@/configs/config";

export async function selectEmoji(activityDescription: string) : Promise<string> {
    try {
        const client = new OpenAI({apiKey: config.openai.key});

    const response = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
            { 
                role: "system", 
                content: "You are a helpful assistant that selects appropriate emojis for activities. Respond with only a single emoji that best represents the given activity." 
            },
            { 
                role: "user", 
                content: `Select an appropriate emoji for this activity: ${activityDescription}` 
            }
        ],
        max_tokens: 10,
        temperature: 0.3
    });

    if (response.choices[0].message.content) {
        const emoji = response.choices[0].message.content.trim();
        return emoji;
    }
    }
    catch {
        return '🎯';
    }
    return '🎯';

}

export function getEmojiUrl(emoji: string) : string {
        let emoji_code = [...emoji].map(e => e.codePointAt(0)?.toString(16).padStart(4, '0')).join(`-`).toUpperCase()
        if (emoji_code.length === 10) emoji_code = emoji_code.replace("-FE0F", "");
        return `https://raw.githubusercontent.com/hfg-gmuend/openmoji/master/color/72x72/${emoji_code}.png`
}
