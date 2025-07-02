'use client'

import * as React from 'react'
import { useFormContext, Controller } from 'react-hook-form'
import { TimePicker } from '../time-picker'
import { FormField } from './form-field'
import { cn } from '@/lib/utils'

interface FormTimePickerProps {
  name: string
  label?: string
  required?: boolean
  className?: string
  icon?: React.ReactNode
  placeholder?: string
  // This is used to sync the width of the container with the width of the input, maybe better way to do this
  containerRef?: React.RefObject<HTMLDivElement>
}

export function FormTimePicker({ 
  name, 
  label, 
  required = false,
  className,
  icon,
  placeholder = "Select time",
  containerRef
}: FormTimePickerProps) {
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
              <TimePicker
                className={cn(
                  error && '[&>input]:border-destructive [&>input]:focus-visible:border-destructive [&>input]:focus-visible:ring-destructive/50',
                  'w-full'
                )}
                placeholder={placeholder}
                date={field.value} 
                setDate={(date) => field.onChange(date || new Date())} 
                containerRef={containerRef}
              />
            </div>
          </div>
        )}
      />
    </FormField>
  )
} 