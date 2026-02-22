import { getSession } from '@/lib/session/web-session'
import { NextResponse } from 'next/server'
import { logger } from '@/lib/logger'

export async function GET() {
  try {

    const session = await getSession()

    if (!session?.isVentlyAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const envVars = Object.keys(process.env).map(key => ({
      name: key,
      value: process.env[key] || ''
    }))

    return NextResponse.json(envVars)
  } catch (error) {
    logger.api.error('Error fetching environment variables', { action: 'dev-env-vars' }, {
      error: error instanceof Error ? error.message : String(error),
    })
    return NextResponse.json(
      { error: 'Failed to fetch environment variables' },
      { status: 500 }
    )
  }
}