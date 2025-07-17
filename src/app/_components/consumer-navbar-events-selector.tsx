"use client"

import * as React from "react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useSearchParams } from "next/navigation"
import { UserMenuButton } from "@/components/user-menu-button"
import { VentlyButton } from "@/components/vently-button"
import { isLaunched } from "@/configs/client-flags"
import { Plus } from "lucide-react"
import { useRouter } from "next/navigation"
import { useSession } from "@/components/session-provider"

export default function ConsumerNavBarEventsSelector({ genres }: { genres: string[] }) {
  const searchParams = useSearchParams()
  const genre = searchParams.get('genre') || 'all'
  const date = searchParams.get('date') || 'all'
  const router = useRouter()
  const { session, setSession, setUser } = useSession()

  const handleAddEvent = () => {
    router.push('/events/create')
  }

  const handleLogout = () => {
    setSession(null);
    setUser(null);
    router.push('/')
  }

  return (
    <header className="p-4 w-full">
      <nav className={`mx-auto flex ${ session ? 'max-w-lg' : 'max-w-md'} items-center justify-between rounded-full bg-neutral-900 border border-zinc-600 p-2 backdrop-blur-lg w-full`}>
        <div className="flex items-center gap-1 w-full">
        <div className="flex items-center gap-1 p-2">
            {session && (
              <UserMenuButton organizations={[]} showDashboardLink={true} onLogout={handleLogout} />
            )}
          </div>
          <div className="flex items-center w-full gap-1">
          
            <Select value={genre} onValueChange={(value) => {
              const params = new URLSearchParams(searchParams)
              params.set('genre', value)
              window.location.search = params.toString()
            }}>
              <SelectTrigger className="ring-0 border-0 focus-visible:ring-offset-0 focus-visible:ring-0 w-full h-9 bg-transparent rounded-none border-0 text-sm font-medium text-muted-foreground hover:text-foreground focus:outline-none focus:ring-0 focus:border-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Genres</SelectItem>
                {genres.map((genreOption: string) => (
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

              <SelectTrigger className="ring-0 border-0 focus-visible:ring-offset-0 focus-visible:ring-0 w-full h-9 bg-transparent rounded-none border-0 text-sm font-medium text-muted-foreground hover:text-foreground focus:outline-none focus:ring-0 focus:border-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Anytime</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="tomorrow">Tomorrow</SelectItem>
                <SelectItem value="this-week">This Week</SelectItem>
                <SelectItem value="next-week">Next Week</SelectItem>
                <SelectItem value="beyond-next-week">Beyond Next Week</SelectItem>
              </SelectContent>
            </Select>
            { isLaunched() && (
            <VentlyButton onClick={handleAddEvent} className="rounded-full">
             <div className="flex items-center gap-2 block md:hidden"><Plus className="size-4"/> Event</div>
             <div className="flex items-center gap-2 hidden md:block">Add Event</div>
            </VentlyButton>)}
            
          </div>
          
        </div>
      </nav>
    </header>
  )
}
