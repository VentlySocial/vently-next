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
}

export function DatePicker({ date, setDate, className = '' }: DatePickerProps) {
  return (
    <div className={cn('h-10', className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            data-empty={!date}
            className="h-10 text-base w-full justify-start text-left font-normal data-[empty=true]:text-muted-foreground"
          >
            {date ? format(date, "M/d/yy") : <span>Date</span>}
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