import "server-only"

import { StreamChat } from "stream-chat";
import { config } from "@/configs/config";
import { getEmojiUrl } from "../openai/emoji-gen";
import { selectEmoji } from "../openai/emoji-gen";

const serverClient = StreamChat.getInstance(config.streamChat.apiKey, config.streamChat.secretKey);

export async function createUserToken(userId: string) {
    const token = await serverClient.createToken(userId);
    return token;
}

export async function createChannel(planId: string, creatorId: string, activityDescription: string, startDate: Date) {
    const channel = serverClient.channel('messaging', planId, {
        created_by_id: creatorId,
        // @ts-expect-error This property is not defined in the type
        name: activityDescription,
        start_date: startDate,
        image: getEmojiUrl(await selectEmoji(activityDescription))
    });
    await channel.create();

    channel.addMembers([creatorId]);

    return channel;
}

export async function addMemberToChannel(planId: string, memberId: string) {
    const channel = serverClient.channel('messaging', planId);
    await channel.addMembers([memberId]);
}

export async function removeMemberFromChannel(planId: string, memberId: string) {
    const channel = serverClient.channel('messaging', planId);
    await channel.removeMembers([memberId]);
}

export async function getChannel(planId: string) {
    const channel = serverClient.channel('messaging', planId);
    return channel;
}