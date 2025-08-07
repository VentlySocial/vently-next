"use client";

import { CurrencyInput } from "@/components/currency-input";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { TicketTier } from "@/dal/dto/event.dto";
import { useEffect, useState } from "react";

export default function TicketTierBody({ isNew, ticketTier, onTicketTierUpdate }: { isNew: boolean, ticketTier: TicketTier, onTicketTierUpdate: (ticketTier: TicketTier) => void }) {
  const [localTicketTier, setLocalTicketTier] = useState<TicketTier>(ticketTier);
  const [isPaid, setIsPaid] = useState(isNew ? false : !!ticketTier.price);
  const [hasQuantity, setHasQuantity] = useState(isNew ? false : !!ticketTier.capacity);

  useEffect(() => {
    onTicketTierUpdate(localTicketTier);
  }, [localTicketTier, onTicketTierUpdate]);

  useEffect(() => {
    if (isNew) {
      setLocalTicketTier({
        ...ticketTier,
        name: '',
        description: '',
        price: null,
        capacity: null,
        sales_window: {
          start_date: new Date(),
          end_date: undefined,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
      });
      setIsPaid(false);
      setHasQuantity(false);
    }
  }, [isNew, ticketTier]);

  const handleFieldChange = (field: keyof TicketTier, value: string | number | Date | null | undefined | object) => {
    setLocalTicketTier(prev => ({ ...prev, [field]: value }));
  };



  return (
    <div className="px-6 py-4 space-y-6">
      <div className="space-y-4">
        <Input 
            placeholder="Name" 
            value={localTicketTier.name}
            onChange={(e) => handleFieldChange('name', e.target.value)}
        />
        <Textarea 
            placeholder="Description"
            value={localTicketTier.description || ''}
            onChange={(e) => handleFieldChange('description', e.target.value)}
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label htmlFor="quantity-switch" className="font-medium">
            Quantity
          </Label>
          <Switch
            id="quantity-switch"
            checked={hasQuantity}
            onCheckedChange={setHasQuantity}
          />
        </div>
        {hasQuantity && <Input 
            placeholder="Unlimited"
            type="number"
            value={localTicketTier.capacity || ''}
            onChange={(e) => handleFieldChange('capacity', e.target.value ? parseInt(e.target.value) : null)}
        />}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label htmlFor="paid-ticket-switch" className="font-medium">
            Paid ticket
          </Label>
          <Switch
            id="paid-ticket-switch"
            checked={isPaid}
            onCheckedChange={setIsPaid}
          />
        </div>
        {isPaid && <CurrencyInput 
            placeholder="Ticket Price"
            value={localTicketTier.price || null}
            onChange={(e) => handleFieldChange('price', e)}
        />}
      </div>
    </div>
  );
} 