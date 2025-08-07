import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Toggle } from "@/components/ui/toggle";

const daysOfWeek = [
    { label: 'Sun', value: 0 },
    { label: 'Mon', value: 1 },
    { label: 'Tue', value: 2 },
    { label: 'Wed', value: 3 },
    { label: 'Thu', value: 4 },
    { label: 'Fri', value: 5 },
    { label: 'Sat', value: 6 },
  ];

export function DayOfWeekSelector({selectedWeekdays, open, onClose}: {selectedWeekdays: number[], open: boolean, onClose: (days: number[]) => void}) {

    const [days, setDays] = useState(selectedWeekdays);

    function handleToggleWeekday(day: number, pressed: boolean) {
        const next = pressed
            ? [...days, day]
            : days.filter(d => d !== day);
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
          <DialogTitle>Select Days of the Week</DialogTitle>
          <DialogDescription>
            Choose one or more days of the week for the event to repeat on.
          </DialogDescription>
        </DialogHeader>
        <div className="flex gap-1 space-y-2 items-center">
                {daysOfWeek.map(day => (
                  <Toggle
                    key={day.value}
                    type="button"
                    value={day.value}
                    pressed={days.includes(day.value)}
                    variant={selectedWeekdays.includes(day.value) ? 'default' : 'outline'}
                    className={cn(
                      'px-3 py-1 rounded-full text-xs font-medium',
                      days.includes(day.value)
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-background'
                    )}
                    onPressedChange={(pressed) => handleToggleWeekday(day.value, pressed)}
                  >
                    {day.label}
                  </Toggle>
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