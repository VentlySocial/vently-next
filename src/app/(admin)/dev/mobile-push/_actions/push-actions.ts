'use server'

import { revalidatePath } from 'next/cache'
import { getSession } from '@/lib/session/web-session'
import { mobilePushService } from '@/dal/services/mobile-push-service'
import { sendToTokens, sendToUser } from '@/infrastructure/firebase/notifications-service'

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

    const result = await sendToUser({
      userId,
      notification: {
        title: 'Vently Test Notification',
        body: 'This is a test push from the admin panel.'
      },
      data: { kind: 'admin-test' }
    })

    revalidatePath('/(admin)/dev/mobile-push')
    return { success: true, data: result }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to send test push'
    return { success: false, error: message }
  }
}

export async function sendTestToAllActiveTokens(): Promise<ActionResult> {
  try {
    console.log('sendTestToAllActiveTokens');
    const session = await getSession()
    if (!session?.isVentlyAdmin) return { success: false, error: 'Unauthorized' }

    const active = await mobilePushService.getAllActiveTokens()
    const tokens = Array.from(new Set(active.map(t => t.token)))

    const result = await sendToTokens({
      tokens,
      notification: {
        title: 'Vently Broadcast Test',
        body: 'This is a broadcast test push from the admin panel.'
      },
      data: { kind: 'admin-broadcast-test' }
    })

    console.log('result', result);

    revalidatePath('/(admin)/dev/mobile-push')
    return { success: true, data: result }
  } catch (err) {
    console.log('err', err);
    const message = err instanceof Error ? err.message : 'Failed to send to all tokens'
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
    const users = Array.from(userIdSet).map(id => ({ id, name: id }))
    return { success: true, data: users }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load users with tokens'
    return { success: false, error: message }
  }
}


