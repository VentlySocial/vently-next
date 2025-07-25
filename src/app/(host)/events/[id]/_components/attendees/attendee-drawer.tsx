"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetHeader, SheetFooter, SheetTitle } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { AttendeeTickets } from "../../page";
import { TicketDTO } from "@/dal/dto/tickets.dto";
import { useEffect } from "react";
import { getImageUrl } from "@/lib/images";
import { checkinTickets } from "../../_actions/checkin-actions";

interface TicketState {
    ticket: TicketDTO;
    tier: { name: string, id: string}
    checked: boolean;
    disabled: boolean;
}

interface CheckInDrawerProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  attendee?: AttendeeTickets;
  event_id: string;
  onCheckedIn: (attendee: AttendeeTickets) => void;
}
const getInitials = (name: string) => {
    if (
      name.length > 0
    ) {
      return name.charAt(0) + name.charAt(1);
    }
    if (name.length > 1) {
      return name.charAt(0) + name.charAt(1);
    }
    if (name.length > 0) {
      return name.charAt(0);
    }
    return 'U';
  };

export default function AttendeeDrawer({ open = true, onOpenChange, attendee, event_id, onCheckedIn }: CheckInDrawerProps) {
  const [tickets, setTickets] = useState<TicketState[]>([]);

useEffect(() => {
    if (attendee) {
    setTickets(
      attendee.tiers.flatMap(tier =>
        tier.tickets.map(ticket => ({
          ticket,
          tier: { name: tier.name, id: tier.id },
          checked: ticket.is_checked_in ?? false,
          disabled: ticket.is_checked_in ?? false,
        }))
      )
    );
    }
}, [attendee]);

  const [selectAll, setSelectAll] = useState(false);

const handleCheckIn = async () => {
  const ticketIds = tickets.filter(ticket => ticket.checked && !ticket.disabled).map(ticket => ticket.ticket.id!);
  await checkinTickets(event_id, ticketIds);
  // Rebuild AttendeeTickets from updated tickets state
  if (attendee) {
    const updatedTiers = attendee.tiers.map(tier => {
      const updatedTickets = tier.tickets.map(ticket => {
        const updated = tickets.find(t => t.ticket.id === ticket.id);
        return updated
          ? { ...ticket, is_checked_in: updated.checked }
          : ticket;
      });
      return { ...tier, tickets: updatedTickets };
    });
    attendee = { ...attendee, tiers: updatedTiers };
    onCheckedIn(attendee);
  }

  onOpenChange?.(false);
}

  const handleSelectAll = (checked: boolean) => {
    setSelectAll(checked);
    setTickets(prev => prev.map(ticket => ({ ...ticket, checked: ticket.disabled ? true : !ticket.checked })));
  };

  const handleTicketCheck = (id: string, checked: boolean) => {
    setTickets(prev => {
      const updated = prev.map(ticket => 
        ticket.ticket.id === id ? { ...ticket, checked } : ticket
      );
      const allChecked = updated.every(ticket => ticket.checked);
      setSelectAll(allChecked);
      return updated;
    });
  };

  const selectedCount = tickets.filter(ticket => ticket.checked).length;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="bg-neutral-900 border-neutral-800 text-white max-w-md mx-auto">
        {/* Header */}
        <SheetHeader className="pb-6">
            
          <div className="flex items-center justify-between">
          <SheetTitle>Check In</SheetTitle>
          </div>
        </SheetHeader>
        
        <div className="px-6 space-y-6">
          {/* Buyer Details */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
            <Avatar className='cursor-pointer w-[32px] h-[32px]'>
          <AvatarImage className='rounded-full w-[32px] h-[32px]'
            src={
              attendee?.user.profile_photo_id
                ? getImageUrl(attendee?.user.profile_photo_id)
                : undefined
            }
            width={32}
            height={32}
          />
          <AvatarFallback><div className="w-[32px] h-[32px] rounded-full bg-purple-500 text-5xl flex items-center justify-center">{getInitials(attendee?.user.first_name ?? '').toUpperCase()}</div></AvatarFallback>
        </Avatar>
              <div className="flex flex-col">
                <span className="font-semibold text-neutral-50">{attendee?.user.first_name} {attendee?.user.last_name}</span>
                <span className="text-sm text-neutral-400">{attendee?.user.phone_number}</span>
              </div>
            </div>
            
            
            <Separator className="bg-white/[0.01]" />
          </div>

          {/* Select All */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-50">Select all</span>
            <Checkbox
              checked={selectAll}
              onCheckedChange={handleSelectAll}
              className="bg-white border-white data-[state=checked]:bg-white/20"
            />
          </div>

          {/* Tickets List */}
          <div className="space-y-3">
            {tickets.map((ticket, index) => (
              <div key={ticket.ticket.id!} className="bg-neutral-800 rounded-2xl p-4">
                <div className="flex items-center gap-4">
                  <div className="flex-1 flex items-center gap-5">
                    <span className="text-xl font-medium text-neutral-400 w-6">
                      {index + 1}.
                    </span>
                    <div className="space-y-1">
                      <div className="font-semibold text-neutral-50">
                        {ticket.tier.name}
                      </div>
                      <div className="text-sm text-neutral-400">
                        Purchased {ticket.ticket.created_at?.toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <Checkbox
                    checked={ticket.checked}
                    disabled={ticket.disabled}
                    onCheckedChange={(checked) => handleTicketCheck(ticket.ticket.id!, checked as boolean)}
                    className="bg-white border-white data-[state=checked]:bg-white/20 h-6 w-6"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <SheetFooter className="pt-6">
          <Button onClick={handleCheckIn}
            className="bg-indigo-600 hover:bg-indigo-700 text-white h-9 rounded-lg shadow-sm"
            disabled={selectedCount === 0}
          >
            Check in {selectedCount > 0 ? `(${selectedCount})` : ''}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}