'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CalendarPlus, QrCode, Share2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { VentlyLogo } from '@/components/vently-logo';
import { PrimaryColorButton } from '@/components/primary-color-button';
import { useRouter } from 'next/navigation';
import { useSession } from '@/components/session-provider';
import { EventDTO } from '@/dal/dto/event.dto';
import { TicketCheckoutItem } from '@/dal/dto/ticket-checkout-item.dto';

interface CheckoutCompleteDialogProps {
  event: EventDTO;
  items: TicketCheckoutItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CheckoutCompleteDialog({ event, items, open, onOpenChange }: CheckoutCompleteDialogProps) {
  const router = useRouter();
  const { user } = useSession();

  function formatICSDate(date: Date): string {
    const yyyy = date.getUTCFullYear().toString().padStart(4, '0');
    const mm = (date.getUTCMonth() + 1).toString().padStart(2, '0');
    const dd = date.getUTCDate().toString().padStart(2, '0');
    const hh = date.getUTCHours().toString().padStart(2, '0');
    const min = date.getUTCMinutes().toString().padStart(2, '0');
    const ss = date.getUTCSeconds().toString().padStart(2, '0');
    return `${yyyy}${mm}${dd}T${hh}${min}${ss}Z`;
  }

  function sanitizeIcsText(text?: string | null): string {
    if (!text) return '';
    return text
      .replace(/\\/g, '\\\\')
      .replace(/\n/g, '\\n')
      .replace(/, /g, ',')
      .replace(/,/g, '\\,')
      .replace(/;/g, '\\;');
  }

  function buildLocationString(): string {
    const loc = event.location;
    const cityState = [loc.city, loc.state].filter(Boolean).join(', ');
    return [loc.name, loc.address, cityState, loc.zip_code]
      .filter(Boolean)
      .join(', ');
  }

  function downloadIcs(): void {
    const start = new Date(event.event_times.start_date);
    const end = new Date(event.event_times.end_date || new Date(start.getTime() + 3 * 60 * 60 * 1000));

    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Vently//Calendar 1.0//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${event.id || Math.random().toString(36).slice(2)}@vently.app`,
      `DTSTAMP:${formatICSDate(new Date())}`,
      `DTSTART:${formatICSDate(start)}`,
      `DTEND:${formatICSDate(end)}`,
      `SUMMARY:${sanitizeIcsText(event.name)}`,
      `DESCRIPTION:${sanitizeIcsText(event.description)}`,
      `LOCATION:${sanitizeIcsText(buildLocationString())}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = (event.name || 'event').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
    a.href = url;
    a.download = `${safeName}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function openGoogleCalendar(): void {
    const start = new Date(event.event_times.start_date);
    const end = new Date(event.event_times.end_date || new Date(start.getTime() + 3 * 60 * 60 * 1000));
    const format = (d: Date) => {
      const yyyy = d.getUTCFullYear().toString().padStart(4, '0');
      const mm = (d.getUTCMonth() + 1).toString().padStart(2, '0');
      const dd = d.getUTCDate().toString().padStart(2, '0');
      const hh = d.getUTCHours().toString().padStart(2, '0');
      const min = d.getUTCMinutes().toString().padStart(2, '0');
      const ss = d.getUTCSeconds().toString().padStart(2, '0');
      return `${yyyy}${mm}${dd}T${hh}${min}${ss}Z`;
    };
    const details = sanitizeIcsText(event.description || '');
    const text = encodeURIComponent(event.name);
    const dates = `${format(start)}/${format(end)}`;
    const location = encodeURIComponent(buildLocationString());
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${dates}&details=${encodeURIComponent(details)}&location=${location}&sprop=name:Vently`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  async function shareTickets(): Promise<void> {
    const shareData = {
      title: event.name,
      text: `I just secured tickets to ${event.name}!` ,
      url: `${window.location.origin}/tickets?eventId=${event.id}`,
    };
    try {
      if (navigator.share) await navigator.share(shareData);
      else if (navigator.clipboard) await navigator.clipboard.writeText(shareData.url);
    } catch {
      // user cancelled or share failed
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[520px] p-6 bg-zinc-900 text-white border-zinc-800'>
        <div className='flex flex-col items-center text-center gap-5'>
          <div className='size-14 rounded-2xl overflow-hidden ring-1 ring-white/10 shadow-md'>
            <VentlyLogo size={56} />
          </div>
          <DialogHeader className='gap-1 text-center'>
            <DialogTitle className='text-2xl font-semibold text-white'>Tickets Secured 🎉</DialogTitle>
            <DialogDescription className='sr-only'>Your tickets are ready</DialogDescription>
          </DialogHeader>
          <div className='text-white/95 text-xl md:text-2xl font-semibold leading-snug'>
            {event.name}
          </div>
          <div className='mt-1 text-lg text-white'>{[user?.first_name, user?.last_name].filter(Boolean).join(' ') || 'Your ticket'}</div>
          <div className='text-base text-white/80'>
            {items.filter(i => i.quantity > 0).map(i => `${i.quantity}x ${i.ticket_tier.name}`).join(', ')}
          </div>
          <div className='mt-2 flex items-center justify-center gap-3'>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant='outline'
                  size='icon'
                  className='bg-zinc-900 border-zinc-700 text-white hover:bg-zinc-800'
                  aria-label='Add to calendar'
                >
                  <CalendarPlus />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='center' className='border-zinc-700 bg-zinc-900 text-white'>
                <DropdownMenuItem onClick={openGoogleCalendar}>Google Calendar</DropdownMenuItem>
                <DropdownMenuItem onClick={downloadIcs}>Download .ics</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant='outline'
              size='icon'
              className='bg-zinc-900 border-zinc-700 text-white hover:bg-zinc-800'
              aria-label='Share'
              onClick={shareTickets}
            >
              <Share2 />
            </Button>
            <Button
              variant='outline'
              size='icon'
              className='bg-zinc-900 border-zinc-700 text-white hover:bg-zinc-800'
              aria-label='View QR code'
              onClick={() => router.push(`/tickets?eventId=${event.id}`)}
            >
              <QrCode />
            </Button>
          </div>
          <div className='mt-2 flex gap-2'>
            <PrimaryColorButton
              className='h-10'
              primaryColor={event.primary_color ?? '#000000'}
              onClick={() => {
                onOpenChange(false);
                router.push(`/tickets?eventId=${event.id}`);
              }}
            >
              View tickets
            </PrimaryColorButton>
            <PrimaryColorButton
              className='h-10'
              primaryColor={event.primary_color ?? '#000000'}
              onClick={shareTickets}
            >
              Share
            </PrimaryColorButton>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}


