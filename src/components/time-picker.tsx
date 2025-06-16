'use client';

import * as React from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export function TimePicker({placeholder, className, date, setDate}: {placeholder: string, className: string, date: Date | null, setDate: (date: Date | null) => void}) {


  return (
      <Input
        type='time'
        step='60'
        onChange={(e) => {
          const [hours, minutes] = e.target.value.split(':').map(Number);
          const newDate = new Date();
          newDate.setHours(hours, minutes, 0);
          setDate(newDate);
        }}
        value={date ? `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}` : ''}
        placeholder={placeholder}
        className={cn('bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none', className)}
      />
  );
}
