"use client"

import * as React from "react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

interface DatePickerProps {
  date: Date | null;
  setDate: (date: Date | null) => void;
  className?: string;
  placeholder?: string;
  buttonClassName?: string;
}

export function DatePicker({ date, setDate, className = '', buttonClassName = '', placeholder = 'Event date' }: DatePickerProps) {
  return (
    <div className={cn('h-10 flex items-center', className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            data-empty={!date}
            className={cn(
              "h-10 text-base w-full justify-start text-left font-normal data-[empty=true]:text-muted-foreground",
              buttonClassName
            )}
          >
            {date ? format(date, "MMM d, yyyy") : <span>{placeholder}</span>}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0">
          <Calendar 
            mode="single" 
            selected={date || undefined} 
            onSelect={(date) => setDate(date || null)}
            initialFocus
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}