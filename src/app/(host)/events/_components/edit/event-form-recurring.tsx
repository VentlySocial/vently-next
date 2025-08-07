'use client';

import * as React from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import type { FormData } from '../../_types/form-data';
import { FormSelect } from '@/components/forms/form-select';
import { CalendarDaySelector } from './calendar-day-selector';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { DayOfWeekSelector } from './day-of-week-selector'
import { useEffect } from 'react';

const recurrenceOptions = [
    { label: 'One-Time', value: 'one-time' },
    { label: 'Weekly', value: 'weekly' },
    { label: 'Monthly', value: 'monthly' },

];



export function EventFormRecurring({isEdit}: {isEdit: boolean}) {
  const { watch, setValue } = useFormContext<FormData>();
  const recurrenceType = watch('recurrence_type');
  const [selectedWeekDays, setSelectedWeekDays] = useState<number[]>([]);
  const [seletedMonthDays, setSelectedMonthDays] = useState<number[]>([]);
  const [isMonthlyCalendarOpen, setIsMonthlyCalendarOpen] = useState(false);
  const [isWeeklyCalendarOpen, setIsWeeklyCalendarOpen] = useState(false);

  const recurrenceWeekdays = useWatch({ name: 'recurrence_weekdays' });
  const recurrenceMonthDays = useWatch({ name: 'recurrence_month_days' });

  useEffect(() => {
    setSelectedWeekDays(recurrenceWeekdays);
    setSelectedMonthDays(recurrenceMonthDays);
  }, [recurrenceWeekdays, recurrenceMonthDays]);


  function onMonthlyCalendarClose(days: number[]) {
    setValue('recurrence_month_days', days);
    setSelectedMonthDays(days);
    setIsMonthlyCalendarOpen(false);
  }

  function onWeeklyCalendarClose(days: number[]) {
    setValue('recurrence_weekdays', days);
    setSelectedWeekDays(days);
    setIsWeeklyCalendarOpen(false);
  }

  return (
    <div className="flex flex-row gap-4 items-center">
        <FormSelect name="recurrence_type" options={recurrenceOptions} className="w-50" disabled={isEdit} />
          {recurrenceType === 'weekly' && (
             <div className="flex flex-col gap-2 items-start">
             <Button disabled={isEdit}
               variant="outline"
               type="button"
               formNoValidate={true}
               className="self-start"
               onClick={() => setIsWeeklyCalendarOpen(true)}
             ><>
               {selectedWeekDays.length + ' days selected'}
               <ChevronDown/> </>
             </Button>
             <DayOfWeekSelector
               selectedWeekdays={selectedWeekDays}
               open={isWeeklyCalendarOpen}
               onClose={onWeeklyCalendarClose}
             />
           </div>
          )}
          {recurrenceType === 'monthly' && (
            <div className="flex flex-col gap-2 items-start">
              <Button disabled={isEdit}
                variant="outline"
                type="button"
                formNoValidate={true}
                className="self-start"
                onClick={() => setIsMonthlyCalendarOpen(true)}
              ><>
                {seletedMonthDays.length + ' days selected'}
                <ChevronDown/> </>
              </Button>
              <CalendarDaySelector
                selectedDays={seletedMonthDays}
                open={isMonthlyCalendarOpen}
                onClose={onMonthlyCalendarClose}
              />
            </div>
          )}
    </div>
  );
}
