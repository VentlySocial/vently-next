'use client'

import { useEffect, useId, useState } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface UserOption {
  id: string
  name: string
}

interface Props {
  name?: string
  usersLoader: () => Promise<{ success: boolean; data?: UserOption[]; error?: string }>
  placeholder?: string
  defaultValue?: string
  onChange?: (userId: string) => void
}

export function UserSelect({ name = 'userId', usersLoader, placeholder = 'Select user', defaultValue, onChange }: Props) {
  const inputId = useId()
  const [users, setUsers] = useState<UserOption[]>([])
  const [value, setValue] = useState<string | undefined>(defaultValue)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        setLoading(true)
        const res = await usersLoader()
        if (!mounted) return
        if (res.success && res.data) {
          setUsers(res.data)
          if (!defaultValue && res.data.length > 0) setValue(res.data[0].id)
        } else {
          setError(res.error || 'Failed to load users')
        }
      } finally {
        setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [usersLoader, defaultValue])

  function handleChange(next: string) {
    setValue(next)
    onChange?.(next)
  }

  return (
    <div className="flex items-center gap-2">
      <input id={inputId} type="hidden" name={name} value={value || ''} readOnly />
      <Select value={value} onValueChange={handleChange} disabled={loading || !!error}>
        <SelectTrigger className="w-72">
          <SelectValue placeholder={loading ? 'Loading…' : (error || placeholder)} />
        </SelectTrigger>
        <SelectContent>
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


