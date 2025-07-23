import 'server-only'

import OpenAI from "openai";
import { config } from "@/configs/config";

export async function generateImage(prompt: string): Promise<Buffer | null> {
    const client = new OpenAI({ apiKey: config.openai.key });

    const img = await client.images.generate({
        model: "gpt-image-1",
        prompt: prompt,
        n: 1,
        size: "1024x1536",
        quality: "high",
        output_format: "jpeg"
    });

    if (img.data && img.data[0].b64_json) {
        const imageBuffer = Buffer.from(img.data[0].b64_json, "base64");
        return imageBuffer;
    }
    return null;

}

