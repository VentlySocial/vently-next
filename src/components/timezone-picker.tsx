'use client';

import * as React from "react"
import { Check, ChevronsUpDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

const timezones = [
  { value: 'PST', label: 'Pacific Time (PT)' },
  { value: 'MST', label: 'Mountain Time (MT)' },
  { value: 'CST', label: 'Central Time (CT)' },
  { value: 'EST', label: 'Eastern Time (ET)' },
  { value: 'AKST', label: 'Alaska Time (AKT)' },
  { value: 'HST', label: 'Hawaii Time (HT)' }
];

interface TimezonePickerProps {
  value: string;
  setValue: (value: string) => void;
  className?: string;
}

export function TimezonePicker({ value, setValue, className = '' }: TimezonePickerProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <div className={cn('h-10', className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="h-10 text-base w-full justify-between"
          >
            {value
              ? timezones.find((timezone) => timezone.value === value)?.value
              : 'Select timezone...'}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
      <PopoverContent className="w-full p-0">
        <Command>
          <CommandInput placeholder="Search timezone..." />
          <CommandEmpty>No timezone found.</CommandEmpty>
          <CommandGroup>
            {timezones.map((timezone) => (
              <CommandItem
                key={timezone.value}
                value={timezone.value}
                onSelect={(currentValue) => {
                  setValue(currentValue === value ? '' : currentValue);
                  setOpen(false);
                }}
              >
                <Check
                  className={cn(
                    'mr-2 h-4 w-4',
                    value === timezone.value ? 'opacity-100' : 'opacity-0'
                  )}
                />
                {timezone.label}
              </CommandItem>
            ))}
          </CommandGroup>
        </Command>
      </PopoverContent>
      </Popover>
    </div>
  );
}
