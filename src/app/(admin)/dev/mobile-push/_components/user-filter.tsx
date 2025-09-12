'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface UserOption {
  id: string
  name: string
}

interface Props {
  usersLoader: () => Promise<{ success: boolean; data?: UserOption[]; error?: string }>
}

export function UserFilter({ usersLoader }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [users, setUsers] = useState<UserOption[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const current = searchParams.get('userId') || 'all'

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        setLoading(true)
        const res = await usersLoader()
        if (!mounted) return
        if (res.success && res.data) setUsers(res.data)
        else setError(res.error || 'Failed to load users')
      } finally {
        setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [usersLoader])

  function onChange(next: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (next === 'all') params.delete('userId')
    else params.set('userId', next)
    const qs = params.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname)
  }

  return (
    <div className="flex items-center gap-2">
      <Select value={current} onValueChange={onChange} disabled={loading || !!error}>
        <SelectTrigger className="w-80">
          <SelectValue placeholder={loading ? 'Loading…' : (error || 'Filter by user')} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All users</SelectItem>
          {users.map(u => (
            <SelectItem key={u.id} value={u.id}>
              {u.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}


