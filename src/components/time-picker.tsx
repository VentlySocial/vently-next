'use client';

import * as React from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface TimePickerProps {
  placeholder: string;
  className?: string;
  date: Date | null;
  setDate: (date: Date | null) => void;
}

export function TimePicker({ placeholder, className = '', date, setDate }: TimePickerProps) {

  const [entered, setEntered] = useState(false);
  return (
    <div className={cn('h-10 flex items-center', className)}>
      <Input
        type='time'
        step='60'
        onClick={() => setEntered(true)}
        onChange={(e) => {
          const [hours, minutes] = e.target.value.split(':').map(Number);
          const newDate = new Date();
          newDate.setHours(hours, minutes, 0, 0);
          setDate(newDate);
        }}
        value={date ? `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}` : ''}
        className={cn('h-10 text-base w-full bg-background [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none', !entered && 'text-transparent')}
      />
      {!entered && (
        <span className={cn('absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none')}>
          {placeholder}
        </span>
      )}
    </div>
  );
}
