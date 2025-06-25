"use client"

import * as React from "react"
import Link from "next/link"
import { Search, ChevronDown, Menu } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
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
    <header className="p-4">
      <nav className="mx-auto flex max-w-sm items-center justify-between rounded-full border border-zinc-600 bg-background/80 p-2 backdrop-blur-lg">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="rounded-lg">
            <Search className="h-4 w-4 text-muted-foreground" />
          </Button>
          <div className="hidden items-center gap-1 md:flex">
            <Select value={genre} onValueChange={(value) => {
              const params = new URLSearchParams(searchParams)
              params.set('genre', value)
              window.location.search = params.toString()
            }}>
              <SelectTrigger className="w-48 h-9 bg-transparent border-0 text-sm font-medium text-muted-foreground hover:text-foreground">
                <SelectValue />
                <ChevronDown className="h-4 w-4" />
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
                <ChevronDown className="h-4 w-4" />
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

        <div className="flex items-center">
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-lg">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="bottom" className="w-full rounded-t-lg">
                <SheetHeader className="mb-4">
                  <SheetTitle className="text-left">Menu</SheetTitle>
                </SheetHeader>
                <div className="grid gap-2">
                  <Link
                    href="#"
                    className="flex items-center justify-between rounded-md p-2 text-muted-foreground"
                  >
                    Genre
                    <ChevronDown className="h-4 w-4" />
                  </Link>
                  <Link
                    href="#"
                    className="flex items-center justify-between rounded-md p-2 text-muted-foreground"
                  >
                    Time
                    <ChevronDown className="h-4 w-4" />
                  </Link>
                  <Button className="mt-4 w-full rounded-full">
                    Create Event
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </nav>
    </header>
  )
}
