'use client'

import * as React from 'react'
import { useFormContext, Controller } from 'react-hook-form'
import { DatePicker } from '../date-picker'
import { FormField } from './form-field'
import { cn } from '@/lib/utils'

interface FormDatePickerProps {
  name: string
  label?: string
  required?: boolean
  className?: string
  icon?: React.ReactNode
  placeholder?: string
}

export function FormDatePicker({ 
  name, 
  label, 
  required = false,
  className,
  icon,
  placeholder = "Select date"
}: FormDatePickerProps) {
  const { control, formState: { errors } } = useFormContext()
  const error = errors[name]?.message as string

  return (
    <FormField 
      error={error} 
      label={label} 
      required={required}
      className={className}
    >
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <div className="flex items-center gap-4">
            {icon && (
              <div className="flex-shrink-0 flex items-center justify-center w-5 h-5">
                {icon}
              </div>
            )}
            <div className="flex-1">
              <DatePicker 
                date={field.value} 
                setDate={(date) => field.onChange(date || new Date())} 
                className="w-full"
                buttonClassName={cn(
                  error && 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/50',
                  className
                )}
                aria-invalid={error ? 'true' : 'false'}
              />
            </div>
          </div>
        )}
      />
    </FormField>
  )
} 