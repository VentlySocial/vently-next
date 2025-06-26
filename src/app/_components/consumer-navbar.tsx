"use client"

import * as React from "react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { MusicGenres } from "@/dal/dto/event.dto"
import { useSearchParams } from "next/navigation"

export default function ConsumerNavBar() {
  const searchParams = useSearchParams()
  const genre = searchParams.get('genre') || 'all'
  const date = searchParams.get('date') || 'all'

  return (
    <header className="p-4 w-full">
      <nav className="mx-auto flex max-w-sm items-center justify-between rounded-full border border-zinc-600 bg-neutral-900 p-2 backdrop-blur-lg w-full">
        <div className="flex items-center gap-1 w-full">
          <div className="items-center w-full gap-1 flex">
            <Select value={genre} onValueChange={(value) => {
              const params = new URLSearchParams(searchParams)
              params.set('genre', value)
              window.location.search = params.toString()
            }}>
              <SelectTrigger className="w-48 h-9 bg-transparent border-0 text-sm font-medium text-muted-foreground hover:text-foreground">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Genres</SelectItem>
                {Object.values(MusicGenres).map((genreOption: string) => (
                  <SelectItem key={genreOption} value={genreOption}>
                    {genreOption}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={date} onValueChange={(value) => {
              const params = new URLSearchParams(searchParams)
              params.set('date', value)
              window.location.search = params.toString()
            }}>
              <SelectTrigger className="w-32 h-9 bg-transparent border-0 text-sm font-medium text-muted-foreground hover:text-foreground">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Anytime</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="this-week">This week</SelectItem>
                <SelectItem value="this-month">This Month</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </nav>
    </header>
  )
}
