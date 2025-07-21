'use client';

import * as React from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface TimePickerProps {
  placeholder: string;
  className?: string;
  time: string | null;
  setTime: (time: string | null) => void;
}

export function TimePicker({ placeholder, className = '', time, setTime }: TimePickerProps) {

  const [entered, setEntered] = useState(time ? true : false);
  return (
    <div className={cn('relative h-10 flex items-center', className)}>
      <Input
        type='time'
        step='60'
        onClick={() => setEntered(true)}
        onChange={(e) => {
          setTime(e.target.value);
        }}
        value={time ?? undefined}
        className={cn('h-10 text-base w-full bg-background [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none', !entered && 'text-transparent')}
      />
      {!entered && (
        <span className={cn('absolute inset-0 flex items-center px-3 text-muted-foreground pointer-events-none')}>
          {placeholder}
        </span>
      )}
    </div>
  );
}
