"use client";

import { useEffect, useState } from "react";   
import { VentlyButton } from "@/components/vently-button";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TicketTier } from "@/dal/dto/event.dto";
import TicketTierBody from "./ticket-tier-body";
import { createTicketTier, updateTicketTier } from "../../_actions/ticket-tiers";

export default function TicketTierDrawer({ open, onOpenChange, eventId, isNew, ticketTier }: { open: boolean, onOpenChange: (open: boolean) => void, eventId: string, isNew: boolean, ticketTier: TicketTier }) {
  const [isOpen, setIsOpen] = useState(open);
  const [updatedTicketTier, setUpdatedTicketTier] = useState<TicketTier>(ticketTier);

  useEffect(() => {
    setIsOpen(open);
  }, [open]);

  useEffect(() => {
    setUpdatedTicketTier(ticketTier);
  }, [ticketTier]);


  const ticketTierUpdate = (ticketTier: TicketTier) => {
    setUpdatedTicketTier(ticketTier);
  }

  const saveTicketTier = () => {
    if (isNew) {
      createTicketTier(eventId, updatedTicketTier);
    } else {
      updateTicketTier(eventId, ticketTier.id!, updatedTicketTier);
    }
    onOpenChanged(false);
  }

  const onOpenChanged = (open: boolean) => {
    setIsOpen(open);
    onOpenChange(open);
    console.log('onOpenChanged', open);
  }

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChanged}>
      <SheetContent className="sm:max-w-[500px] flex flex-col">
        <SheetHeader className="px-6 pt-6">
          <SheetTitle>{isNew ? 'Add Ticket' : 'Edit Ticket'}</SheetTitle>
        </SheetHeader>
        <ScrollArea className="flex-grow">
          <TicketTierBody isNew={isNew} ticketTier={ticketTier} onTicketTierUpdate={ticketTierUpdate} />
        </ScrollArea>
        <SheetFooter className="px-6 py-4 border-t">
          <VentlyButton onClick={saveTicketTier} className="w-full">
            {isNew ? 'Create Ticket' : 'Update Ticket'}
          </VentlyButton>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
