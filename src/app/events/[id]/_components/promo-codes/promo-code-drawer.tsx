"use client";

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
import { PromoCode, TicketTier } from "@/dal/dto/event.dto";
import PromoCodeBody from "./promo-code-body";
import { useState } from "react";

export default function PromoCodeDrawer({ isNew, promoCode, ticketTiers, children }: { isNew: boolean, promoCode: PromoCode, ticketTiers: TicketTier[], children: React.ReactNode }) {

  const [isOpen, setIsOpen] = useState(false)

  const promoCodeUpdate = (promoCode: PromoCode) => {
    promoCode.code = promoCode.code
    promoCode.discount_type = promoCode.discount_type
    promoCode.discount_value = promoCode.discount_value
    promoCode.max_uses = promoCode.max_uses
    promoCode.applicable_ticket_tier_ids = promoCode.applicable_ticket_tier_ids
    return promoCode
  }

  const savePromoCode = () => {
    setIsOpen(false)
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        {children}
      </SheetTrigger>
      <SheetContent className="sm:max-w-[500px] flex flex-col">
        <SheetHeader className="px-6 pt-6">
          <SheetTitle>{isNew ? 'Add Promo Code' : 'Edit Promo Code'}</SheetTitle>
        </SheetHeader>
        <ScrollArea className="flex-grow">
          <PromoCodeBody isNew={isNew} promoCode={promoCode} ticketTiers={ticketTiers} onPromoCodeUpdate={promoCodeUpdate} />
        </ScrollArea>
        <SheetFooter className="px-6 py-4 border-t">
          <VentlyButton className="w-full" onClick={savePromoCode}>
            {isNew ? 'Create Promo Code' : 'Update Promo Code'}
          </VentlyButton>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
