'use client';

import * as React from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface TimePickerProps {
  placeholder: string;
  className?: string;
  date: Date | null;
  setDate: (date: Date | null) => void;
  containerRef?: React.RefObject<HTMLDivElement>;
}

export function TimePicker({ placeholder, className = '', date, setDate, containerRef }: TimePickerProps) {
  return (
    <div className={cn('h-10 flex items-center', className)} ref={containerRef}>
      <Input
        type='time'
        step='60'
        onChange={(e) => {
          const [hours, minutes] = e.target.value.split(':').map(Number);
          const newDate = new Date();
          newDate.setHours(hours, minutes, 0, 0);
          setDate(newDate);
        }}
        value={date ? `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}` : ''}
        placeholder={placeholder}
        className='h-10 w-full bg-background [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none'
      />
    </div>
  );
}
