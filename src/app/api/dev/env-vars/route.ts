import { getSession } from '@/lib/session/web-session'
import { NextResponse } from 'next/server'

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
    console.error('Error fetching environment variables:', error)
    return NextResponse.json(
      { error: 'Failed to fetch environment variables' },
      { status: 500 }
    )
  }
}