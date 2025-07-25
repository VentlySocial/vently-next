'use client';

export const dynamic = 'force-dynamic';

import * as React from 'react';
import { AttendeeCard } from './attendee-card';
import { AttendeeRow } from './attendee-row';
import { TicketDTO } from '@/dal/dto/tickets.dto';
import { UserDTO } from '@/dal/dto/user.dto';
import { AttendeeTickets } from '../../page';
import AttendeeDrawer from './attendee-drawer';
import { useCallback, useState } from 'react';
import { QrScanner } from '@/components/qr-scanner';
import { BadScanDialog } from './bad-scan-dialog';
import { checkinTicket } from '../../_actions/checkin-actions';

const getCheckedInStatus = (tickets: TicketDTO[]): string => {
  return (
    tickets.filter((ticket) => ticket.is_checked_in).length +
    ' / ' +
    tickets.length
  );
};

const getCheckedIn = (tickets: TicketDTO[]): boolean => {
  return (
    tickets.filter((ticket) => ticket.is_checked_in).length === tickets.length
  );
};

const getName = (user: UserDTO): string => {
  if (user.last_name) {
    return user.first_name + ' ' + user.last_name;
  }
  return user.first_name;
};

const groupPeopleAlphabetically = (data: AttendeeTickets[]) => {
  return data.reduce<Record<string, AttendeeTickets[]>>((acc, person) => {
    const firstLetter = person.user.first_name[0].toUpperCase();
    if (!acc[firstLetter]) {
      acc[firstLetter] = [];
    }
    acc[firstLetter].push(person);
    return acc;
  }, {});
};

export default function AttendeesTab({
  initialAttendeeData,
  event_id,
  qrScannerOpen,
  setQrScannerOpen,
  onCheckedIn,
}: {
  initialAttendeeData: AttendeeTickets[];
  event_id: string;
  qrScannerOpen: boolean;
  setQrScannerOpen: (open: boolean) => void;
  onCheckedIn: (ticketId: string) => void;
}) {
  const [attendeeData, setAttendeeData] = useState<AttendeeTickets[]>(initialAttendeeData);
  const groupedPeople = groupPeopleAlphabetically(attendeeData);
  const [selectedAttendee, setSelectedAttendee] = useState<
    AttendeeTickets | undefined
  >(undefined);
  const [badScanOpen, setBadScanOpen] = useState(false);

  const handleQrScan = useCallback(async (result: string) => {
    const r = await checkinTicket(event_id, result);
    if (r.success)
      onCheckedIn(result);
    else
      setBadScanOpen(true);
  }, [event_id, onCheckedIn]);


const handleCheckedIn = (attendee: AttendeeTickets) => {
  setAttendeeData(prev => prev.map(person => person.attendee.id === attendee.attendee.id ? attendee : person));
  }

if (attendeeData.length === 0) {
  return (
    <div className="flex flex-col items-center justify-center min-h-64 py-16">
      <p className="text-3xl text-center text-muted-foreground">This event has no attendees yet.</p>
    </div>
  )
}

  return (
    <>
      <div className='bg-background text-foreground p-6 flex flex-col gap-6'>
        <main className='flex-grow'>
          <div className='hidden lg:flex flex-col gap-6'>
            {Object.entries(groupedPeople).map(([letter, people]) => (
              <div key={letter} className='flex flex-col gap-4'>
                <h2 className='text-3xl font-bold text-foreground'>{letter}</h2>
                <div className='grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4'>
                  {people.map((person, index) => (
                    <a key={index} onClick={() => setSelectedAttendee(person)}>
                      <AttendeeCard
                        name={getName(person.user)}
                        status={getCheckedInStatus(
                          person.tiers.flatMap((tier) => tier.tickets)
                        )}
                        checkedIn={getCheckedIn(
                          person.tiers.flatMap((tier) => tier.tickets)
                        )}
                        photo={person.user.profile_photo_id}
                      />
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className='block lg:hidden'>
            <div className='flex items-center justify-between p-4 bg-primary-foreground rounded-t-md border-b border-border'>
              <p className='text-sm font-semibold text-muted-foreground'>
                Name
              </p>
              <p className='text-sm font-semibold text-muted-foreground'>
                Checked In
              </p>
            </div>
            <div className='flex flex-col border-x border-border'>
              {attendeeData.map((person, index) => (
               <a key={index} onClick={() => setSelectedAttendee(person)}> <AttendeeRow
                  key={index}
                  name={getName(person.user)}
                  status={getCheckedInStatus(
                    person.tiers.flatMap((tier) => tier.tickets)
                  )}
                  checkedIn={getCheckedIn(
                    person.tiers.flatMap((tier) => tier.tickets)
                  )}
                /></a>
              ))}
            </div>
          </div>
        </main>
      </div>
      <AttendeeDrawer
        open={!!selectedAttendee}
        onOpenChange={() => setSelectedAttendee(undefined)}
        attendee={selectedAttendee}
        event_id={event_id}
        onCheckedIn={handleCheckedIn}
      />
      <QrScanner
        open={!!qrScannerOpen}
        onOpenChange={(e) => setQrScannerOpen(e)}
        onResult={handleQrScan}
      />
      <BadScanDialog
        open={badScanOpen}
        onOpenChange={(e) => {
          setBadScanOpen(e);
          if (!e) setQrScannerOpen(true);
        }}
      />
    </>
  );
}
