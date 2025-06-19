"use client";

import { useState } from "react";   
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { VentlyButton } from "@/components/vently-button";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function AddTicketDrawer({ children }: { children: React.ReactNode }) {
  const [isPaid, setIsPaid] = useState(false);
  const [hasQuantity, setHasQuantity] = useState(false);
  const [hasSalesWindow, setHasSalesWindow] = useState(false);

  return (
    <Sheet>
      <SheetTrigger asChild>
        {children}
      </SheetTrigger>
      <SheetContent className="sm:max-w-[500px] flex flex-col">
        <SheetHeader className="px-6 pt-6">
          <SheetTitle>Add Ticket</SheetTitle>
        </SheetHeader>
        <ScrollArea className="flex-grow">
          <div className="px-6 py-4 space-y-6">
            <div className="space-y-4">
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Ticket Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="vip">VIP</SelectItem>
                  <SelectItem value="early-bird">Early Bird</SelectItem>
                </SelectContent>
              </Select>
              <Input placeholder="Name" />
              <Textarea placeholder="Description" />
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
              {hasQuantity && <Input placeholder="Unlimited" />}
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
              {isPaid && <Input placeholder="Ticket Price" />}
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="sales-window-switch" className="font-medium">
                  Sales Window
                </Label>
                <Switch
                  id="sales-window-switch"
                  checked={hasSalesWindow}
                  onCheckedChange={setHasSalesWindow}
                />
              </div>
              {hasSalesWindow && (
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 space-y-2">
                    <Label className="text-muted-foreground font-medium">Sales Start</Label>
                    <div className="flex">
                      <Input
                        defaultValue="Fri, Feb 21"
                        className="rounded-r-none"
                      />
                      <Input
                        defaultValue="12:00 PM"
                        className="rounded-l-none border-l-0"
                      />
                    </div>
                  </div>
                  <div className="flex-1 space-y-2">
                    <Label className="text-muted-foreground font-medium">Sales End</Label>
                    <div className="flex">
                      <Input
                        defaultValue="Sun, Feb 23"
                        className="rounded-r-none"
                      />
                      <Input
                        defaultValue="11:59 PM"
                        className="rounded-l-none border-l-0"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </ScrollArea>
        <SheetFooter className="px-6 py-4 border-t">
          <VentlyButton type="submit" className="w-full">
            Create Ticket
          </VentlyButton>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
