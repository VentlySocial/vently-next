"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { TicketTier } from "@/dal/dto/event.dto";
import { useEffect, useState } from "react";

export default function TicketTierBody({ isNew, ticketTier, onTicketTierUpdate }: { isNew: boolean, ticketTier: TicketTier, onTicketTierUpdate: (ticketTier: TicketTier) => void }) {
  const [localTicketTier, setLocalTicketTier] = useState<TicketTier>(ticketTier);
  const [isPaid, setIsPaid] = useState(isNew ? false : !!ticketTier.price);
  const [hasQuantity, setHasQuantity] = useState(isNew ? false : !!ticketTier.capacity);
  const [hasSalesWindow, setHasSalesWindow] = useState(isNew ? false : !!ticketTier.sales_window);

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
      setHasSalesWindow(false);
    }
  }, [isNew, ticketTier]);

  const handleFieldChange = (field: keyof TicketTier, value: string | number | Date | null | undefined | object) => {
    setLocalTicketTier(prev => ({ ...prev, [field]: value }));
  };

  const getStartDate = () => {
    if (localTicketTier.sales_window) {
      return new Date(localTicketTier.sales_window.start_date).toISOString().split('T')[0];
    }
    return '';
  }

  const getEndDate = () => {
    if (localTicketTier.sales_window?.end_date) {
      return new Date(localTicketTier.sales_window.end_date).toISOString().split('T')[0];
    }
    return '';
  }

  return (
    <div className="px-6 py-4 space-y-6">
      <div className="space-y-4">
        <Select>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Ticket Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="standard">Standard</SelectItem>
            <SelectItem value="vip">VIP</SelectItem>
            <SelectItem value="early-bird">Early Bird</SelectItem>
          </SelectContent>
        </Select>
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
            disabled={true}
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
            checked={isPaid} disabled={true}
            onCheckedChange={setIsPaid}
          />
        </div>
        {isPaid && <Input 
            placeholder="Ticket Price"
            type="number"
            value={localTicketTier.price || ''}
            onChange={(e) => handleFieldChange('price', e.target.value ? parseFloat(e.target.value) : null)}
        />}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label htmlFor="sales-window-switch" className="font-medium">
            Sales Window
          </Label>
          <Switch
            id="sales-window-switch"
            checked={hasSalesWindow}
            disabled={true}
            onCheckedChange={setHasSalesWindow}
          />
        </div>
        {hasSalesWindow && (
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 space-y-2">
              <Label className="text-muted-foreground font-medium">Sales Start</Label>
              <div className="flex">
                <Input
                  type="date"
                  className="rounded-r-none"
                  value={getStartDate()}
                />
                <Input
                  type="time"
                  className="rounded-l-none border-l-0"
                />
              </div>
            </div>
            <div className="flex-1 space-y-2">
              <Label className="text-muted-foreground font-medium">Sales End</Label>
              <div className="flex">
                <Input
                  type="date"
                  className="rounded-r-none"
                  value={getEndDate()}
                />
                <Input
                  type="time"
                  className="rounded-l-none border-l-0"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 