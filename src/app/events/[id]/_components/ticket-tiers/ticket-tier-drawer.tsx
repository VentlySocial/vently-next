"use client";

import { useState } from "react";   
import { VentlyButton } from "@/components/vently-button";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TicketTier } from "@/dal/dto/event.dto";
import TicketTierBody from "./ticket-tier-body";

export default function TicketTierDrawer({ isNew, ticketTier, children }: { isNew: boolean, ticketTier: TicketTier, children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [updatedTicketTier, setUpdatedTicketTier] = useState<TicketTier>(ticketTier);

  const ticketTierUpdate = (ticketTier: TicketTier) => {
    setUpdatedTicketTier(ticketTier);
  }

  const saveTicketTier = () => {
    // TODO: Add logic to save the ticket tier
    console.log("Saving ticket tier:", updatedTicketTier);
    setIsOpen(false);
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        {children}
      </SheetTrigger>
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
