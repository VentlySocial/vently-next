'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface EventOption { id: string; name: string }

interface Props { eventsLoader: () => Promise<EventOption[]> }

export function EventFilter({ eventsLoader }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [events, setEvents] = useState<EventOption[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const current = searchParams.get('eventId') || 'none'

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        setLoading(true)
        const res = await eventsLoader()
        if (!mounted) return
        setEvents(res)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load events')
      } finally {
        setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [eventsLoader])

  function onChange(next: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (next === 'none') params.delete('eventId')
    else params.set('eventId', next)
    const qs = params.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname)
  }

  return (
    <div className="flex items-center gap-2">
      <Select value={current} onValueChange={onChange} disabled={loading || !!error}>
        <SelectTrigger className="w-96">
          <SelectValue placeholder={loading ? 'Loading…' : (error || 'Select event')} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="none">No event selected</SelectItem>
          {events.map(e => (
            <SelectItem key={e.id} value={e.id}>
              {e.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}



