"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export interface TicketTierSelection {
    id: string | undefined,
    name: string,
    isSelected: boolean
}

export function TicketTierDropdown({selectedTicketTiers, setSelectedTicketTiers}: {selectedTicketTiers: TicketTierSelection[], setSelectedTicketTiers: (ticketTiers: TicketTierSelection[]) => void}) {

    const handleTicketTierSelection = (ticketTier: TicketTierSelection, checked: boolean) => {
        setSelectedTicketTiers(selectedTicketTiers.map((t) => t.id === ticketTier.id ? { ...t, isSelected: checked } : t))
    }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Select Ticket Tier</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        {selectedTicketTiers.map((ticketTier) => (
            <DropdownMenuCheckboxItem
                key={ticketTier.id}
                checked={ticketTier.isSelected}
                onCheckedChange={(checked) => handleTicketTierSelection(ticketTier, checked)}>
                {ticketTier.name}
            </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
