import "server-only"

import { messagingService } from "@/dal/services/mobile/messaging-service";
import { userService } from "@/dal/services/user-service";
import { getEmojiUrl } from "../openai/emoji-gen";

export async function createUserToken(userId: string) {
    // No longer needed — kept for backward compatibility.
    // Mobile app will stop using chat_token once updated.
    return "";
}

export async function createChannel(planId: string, creatorId: string, activityDescription: string, startDate: Date, emoji: string) {
    return messagingService.createGroupConversation(planId, creatorId, activityDescription, startDate, emoji);
}

export async function createPrivateChannel(userId: string, targetUserId: string) {
    const conversation = await messagingService.getOrCreatePrivateConversation(userId, targetUserId);
    return {
        channelId: conversation.channel_id,
        channelType: 'private',
        conversationId: conversation.id,
    };
}

export async function addMemberToChannel(planId: string, memberId: string, name: string) {
    await messagingService.addMember(planId, memberId);
    await messagingService.sendSystemMessage(planId, name + " has joined the plan!");
}

export async function removeMemberFromChannel(planId: string, memberId: string) {
    await messagingService.removeMember(planId, memberId);
}

export async function getChannel(planId: string) {
    return messagingService.getConversationByChannelId(planId, 'group');
}

export async function sendSystemMessage(planId: string, text: string) {
    await messagingService.sendSystemMessage(planId, text);
}

export async function blockUserOnChat(blockingUserId: string, blockedUserId: string) {
    await messagingService.blockUser(blockingUserId, blockedUserId);
}
