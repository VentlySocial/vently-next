'use client'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Trash2 } from 'lucide-react'
import { EventDTO } from '@/dal/dto/event.dto'
import moment from 'moment'

interface DevEventsTableProps {
  events: EventDTO[]
  deleteAnEvent: (eventId: string) => void
}

export function DevEventsTable({ events, deleteAnEvent }: DevEventsTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-3/4">Event Name</TableHead>
            <TableHead className="w-1/6">Date</TableHead>
            <TableHead className="w-1/6">Location</TableHead>
            <TableHead className="w-1/6">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {events.map((event) => (
            <TableRow key={event.id}>
              <TableCell className="font-medium">{event.name}</TableCell>
              <TableCell>
                {moment(event.event_times.start_date).format('MMM DD, YYYY')}
              </TableCell>
              <TableCell>
                {event.location.name}
              </TableCell>
              <TableCell>
                <Button type="submit" variant="destructive" size="sm" onClick={() => deleteAnEvent(event.id!)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
