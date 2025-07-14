'use client';

export const dynamic = 'force-dynamic';

import * as React from 'react';
import { AttendeeCard } from './attendee-card';
import { AttendeeRow } from './attendee-row';
import { TicketDTO } from '@/dal/dto/tickets.dto';
import { UserDTO } from '@/dal/dto/user.dto';
import { AttendeeDTO } from '@/dal/dto/attendee.dto';

export interface AttendeeTicketsData {
  attendee: AttendeeDTO;
  user: UserDTO;
  tickets: TicketDTO[];
}

const getCheckedInStatus = (tickets: TicketDTO[]): string => {
  return tickets.filter(ticket => ticket.is_checked_in).length + ' / ' + tickets.length;
}

const getCheckedIn = (tickets: TicketDTO[]): boolean => {
  return tickets.filter(ticket => ticket.is_checked_in).length === tickets.length;
}

const getName = (user: UserDTO): string => {
  if (user.last_name) {
    return user.first_name + ' ' + user.last_name;
  }
  return user.first_name;
}

const groupPeopleAlphabetically = (data: AttendeeTicketsData[]) => {
  return data.reduce<Record<string, AttendeeTicketsData[]>>((acc, person) => {
    const firstLetter = person.user.first_name[0].toUpperCase();
    if (!acc[firstLetter]) {
      acc[firstLetter] = [];
    }
    acc[firstLetter].push(person);
    return acc;
  }, {});
};

export default function AttendeesTab({ attendeeData }: { attendeeData: AttendeeTicketsData[] }) {
  const groupedPeople = groupPeopleAlphabetically(attendeeData);

  return (
    <div className='bg-background text-foreground p-6 flex flex-col gap-6'>
      <main className='flex-grow'>
        <div className='hidden lg:flex flex-col gap-6'>
          {Object.entries(groupedPeople).map(([letter, people]) => (
            <div key={letter} className='flex flex-col gap-4'>
              <h2 className='text-3xl font-bold text-foreground'>{letter}</h2>
              <div className='grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4'>
                {people.map((person, index) => (
                  <AttendeeCard key={index} name={getName(person.user)} status={getCheckedInStatus(person.tickets)} checkedIn={getCheckedIn(person.tickets)} />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className='block lg:hidden'>
          <div className='flex items-center justify-between p-4 bg-primary-foreground rounded-t-md border-b border-border'>
            <p className='text-sm font-semibold text-muted-foreground'>Name</p>
            <p className='text-sm font-semibold text-muted-foreground'>
              Checked In
            </p>
          </div>
          <div className='flex flex-col border-x border-border'>
            {attendeeData.map((person, index) => (
              <AttendeeRow key={index}  name={getName(person.user)} status={getCheckedInStatus(person.tickets)} checkedIn={getCheckedIn(person.tickets)} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
