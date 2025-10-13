import "server-only"

import { Message, StreamChat, Event as StreamChatEvent } from "stream-chat";
import { config } from "@/configs/config";
import { getEmojiUrl } from "../openai/emoji-gen";
import { planService } from "@/dal/services/mobile/plan-service";
import { sendToUsers } from "../firebase/notifications-service";
import { userService } from "@/dal/services/user-service";

const serverClient = StreamChat.getInstance(config.streamChat.apiKey, config.streamChat.secretKey);

export async function createUserToken(userId: string) {
    const token = await serverClient.createToken(userId);
    return token;
}

export async function createChannel(planId: string, creatorId: string, activityDescription: string, startDate: Date, emoji: string) {
    const channel = serverClient.channel('messaging', planId, {
        created_by_id: creatorId,
        // @ts-expect-error This property is not defined in the type
        name: activityDescription,
        start_date: startDate,
        image: getEmojiUrl(emoji),
        emoji: emoji
    });
    await channel.create();

    channel.addMembers([creatorId]);

    return channel;
}

export async function createPrivateChannel(userId: string, targetUserId: string) {
    const channelId = [userId, targetUserId].sort().join('-');

    const user = await userService.getUserById(userId);
    const targetUser = await userService.getUserById(targetUserId);

    if (!user || !targetUser) {
        throw new Error('User not found');
    }

    const channel = serverClient.channel('private', channelId, {
        members: [userId, targetUserId],
        created_by_id: userId,
        // @ts-expect-error This property is not defined in the type
        name: user.first_name + " & " + targetUser.first_name,
    });

    await channel.create();

    return {
        channelId: channel.id,
        channelType: 'private',
        channel
    };
}


export async function addMemberToChannel(planId: string, memberId: string, name: string) {
    const channel = serverClient.channel('messaging', planId);
    await channel.addMembers([memberId]);
    sendSystemMessage(planId, name + " has joined the plan!")
}

export async function removeMemberFromChannel(planId: string, memberId: string) {
    const channel = serverClient.channel('messaging', planId);
    await channel.removeMembers([memberId]);
}

export async function getChannel(planId: string) {
    const channel = serverClient.channel('messaging', planId);
    return channel;
}

export async function sendSystemMessage(planId: string, text: string) {
    const channel = serverClient.channel('messaging', planId)
    const systemUser = await serverClient.queryUsers({ "id": "vently" })
    const message: Message = {
        text,
        user: systemUser.users[0],
        silent: false,
        type: "system"
    };
    await channel.sendMessage(message);
}

export async function processNewMessageWebhook(event: StreamChatEvent) {
    if (event.channel_type === "messaging") {

        const planId = event.channel_id
        if (!planId) {
            return
        }

        const plan = await planService.getPlanById(planId)
        if (!plan) {
            return
        }

        const user_ids = plan._participants?.filter((p) => p !== event.message?.user?.id)

        await sendToUsers({
            userIds: user_ids || [],
            notification: {
                title: plan.activity_description,
                body: event.message?.text || "",
            },
            data: {
                channelId: "messaging:" +event.channel_id,
            },
            apns: {
                payload: {
                    aps: {
                        badge: event.unread_count
                    }
                }
            }
        })
    } else if (event.cid?.startsWith("private")) {
        if (!event.channel_id) {
            return
        }
       const user_ids = event.channel_id.split('-');
       const otherUserId = user_ids.find(id => id !== event.message?.user?.id);
       if (otherUserId) {

        const otherUser = await userService.getUserById(otherUserId);
        if (otherUser) {
            await sendToUsers({
                userIds: [otherUserId],
                notification: {
                    title: otherUser.first_name,
                    body: event.message?.text || "",
                },
            })
        }
       }
    }
}

export async function blockUserOnChat(blockingUserId: string, blockedUserId: string) {
    try {
        // Server-side user-level block so DMs are hidden and notifications suppressed
        await serverClient.blockUser(blockedUserId, blockingUserId);
    } catch (error) {
        console.error('Stream Chat blockUser failed:', error);
    }
}