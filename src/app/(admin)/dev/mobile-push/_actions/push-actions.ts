'use server'

import { revalidatePath } from 'next/cache'
import { getSession } from '@/lib/session/web-session'
import { mobilePushService } from '@/dal/services/mobile-push-service'
import { sendToUsers } from '@/infrastructure/firebase/notifications-service'
import { userService } from '@/dal/services/user-service'

interface ActionResult<T = unknown> {
  success: boolean
  error?: string
  data?: T
}

export async function sendTestToUser(userId: string): Promise<ActionResult> {
  try {
    const session = await getSession()
    if (!session?.isVentlyAdmin) return { success: false, error: 'Unauthorized' }
    if (!userId) return { success: false, error: 'User ID required' }

    const result = await sendToUsers({
      userIds: [userId],
      apns: {
          payload: {
            aps: {
              'category': 'INVITE_CATEGORY'
            }
          }
        },
        data: {
          planId: '123'
        },
      notification: {
          title: 'Vently Test Notification',
          body: 'This is a test push from the admin panel.'
      },
  });

    revalidatePath('/(admin)/dev/mobile-push')
    return { success: true, data: result }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to send test push'
    return { success: false, error: message }
  }
}

export async function getUsersWithActiveTokens(): Promise<ActionResult<Array<{ id: string; name: string }>>> {
  try {
    const session = await getSession()
    if (!session?.isVentlyAdmin) return { success: false, error: 'Unauthorized' }

    const active = await mobilePushService.getAllActiveTokens()

    // Build a unique list of user IDs with active tokens
    const userIdSet = new Set<string>()
    active.forEach(t => { if (t.user_id) userIdSet.add(t.user_id) })

    // We intentionally avoid joining to user service here to keep this action cheap.
    // The page can show IDs, or separately fetch names if desired.
    const users = await Promise.all(Array.from(userIdSet).map(async id => {


      const user = await userService.getUserById(id);
      return { id, name: user?.first_name + ' ' + user?.last_name || id }
    }))
    return { success: true, data: users }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load users with tokens'
    return { success: false, error: message }
  }
}


