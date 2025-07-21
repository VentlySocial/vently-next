"use client"

import { createContext, useContext, useState, ReactNode } from "react"

interface TimezoneProviderProps {
  children: ReactNode
  initialTimezone?: string
}

interface TimezoneContextValue {
  timezone: string
  setTimezone: (tz: string) => void
}

const TimezoneContext = createContext<TimezoneContextValue | undefined>(undefined)

export function TimezoneProvider({ children, initialTimezone }: TimezoneProviderProps) {
  const [timezone, setTimezone] = useState<string>(initialTimezone || 'America/Los_Angeles')

  return (
    <TimezoneContext.Provider value={{ timezone, setTimezone }}>
      {children}
    </TimezoneContext.Provider>
  )
}

export function useTimezone() {
  const context = useContext(TimezoneContext)
  if (!context)
    throw new Error("useTimezone must be used within a TimezoneProvider")
  return context
}
