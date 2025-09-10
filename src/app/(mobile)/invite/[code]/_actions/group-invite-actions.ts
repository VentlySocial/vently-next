'use server';

import { groupService } from '@/dal/services/mobile/group-service';
import { getSession } from '@/lib/session/web-session';

export async function joinGroupByInviteCode(inviteCode: string) {
  try {
    // Get the current authenticated user
    const session = await getSession();
    
    if (!session) {
      throw new Error('User must be logged in to join a group');
    }

    await groupService.joinGroupByInviteCode(inviteCode, session.userId);

    return { success: true, message: 'Successfully joined the group' };
  } catch (error) {
    console.error('Error joining group:', error);
    return { 
      success: false, 
      message: error instanceof Error ? error.message : 'Failed to join group' 
    };
  }
}
