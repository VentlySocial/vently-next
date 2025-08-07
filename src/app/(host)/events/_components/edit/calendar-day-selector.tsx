import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function CalendarDaySelector({selectedDays, open, onClose}: {selectedDays: number[], open: boolean, onClose: (days: number[]) => void}) {

    const [days, setDays] = useState(selectedDays);

    function handleToggleDay(day: number) {
        const next = days.includes(day)
            ? days.filter(d => d !== day)
            : [...days, day];
        setDays(next);
    }

    function handleClose() {
        onClose(days);
    }

    return (
    // Dialog for selecting days of the month
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Select Days of the Month</DialogTitle>
          <DialogDescription>
            Choose one or more days for the event to repeat on.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-7 gap-1 my-4">
          {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
            <Button
              key={day}
              type="button"
              variant={days.includes(day) ? 'default' : 'outline'}
              className={
                [
                  'px-0 py-1 rounded text-xs font-medium w-8 h-8',
                  days.includes(day)
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-background'
                ].join(' ')
              }
              onClick={() => handleToggleDay(day)}
            >
              {day}
            </Button>
          ))}
        </div>
        <DialogFooter>
          <Button type="button" onClick={(e) => {
            e.preventDefault();
            handleClose();
          }}>
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    )
}