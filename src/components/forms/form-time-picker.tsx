'use client'

import * as React from 'react'
import { useController, UseControllerProps, FieldValues, useFormContext } from 'react-hook-form'
import { TimePicker } from '../time-picker'
import { FormField } from './form-field'
import { cn } from '@/lib/utils'

export function FormTimePicker<T extends FieldValues>(props: UseControllerProps<T> & {
  className?: string
  icon?: React.ReactNode
  placeholder?: string
  includeLabel?: boolean
  actualDate?: Date
}) {
  const { field, fieldState } = useController(props)
  const { className, icon, placeholder = "Select time" } = props
  const { control } = useFormContext()

  const updateDate = (date?: Date | null) => {
    if (!date) {
      field.onChange(null)
      return
    }
    if (props.actualDate) {
      const newDate = new Date(props.actualDate)
      newDate.setHours(date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds())
      field.onChange(newDate)
    } else {
      field.onChange(date)
    }
  }

  return (
    <FormField 
      error={fieldState.error?.message} 
      label={props.includeLabel ? props.name : undefined}
      className={className}
    >
      <div className="flex items-center gap-4">
        {icon && (
          <div className="flex-shrink-0 flex items-center justify-center w-5 h-5">
            {icon}
          </div>
        )}
        <div className="flex-1">
          <TimePicker
            {...field}
            {...control.register(props.name)}
            className={cn(
              fieldState.error && 'h-10 [&>input]:border-destructive [&>input]:focus-visible:border-destructive [&>input]:focus-visible:ring-destructive/50',
              'w-full'
            )}
            placeholder={placeholder}
            date={field.value} 
            setDate={updateDate} 
          />
        </div>
      </div>
    </FormField>
  )
} 