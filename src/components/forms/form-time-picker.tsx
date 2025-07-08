'use client'

import * as React from 'react'
import { useController, UseControllerProps, FieldValues, useFormContext } from 'react-hook-form'
import { TimePicker } from '../time-picker'
import { FormField } from './form-field'
import { cn } from '@/lib/utils'

export function FormTimePicker<T extends FieldValues>(props: UseControllerProps<T> & {
  label?: string
  required?: boolean
  className?: string
  icon?: React.ReactNode
  placeholder?: string
}) {
  const { field, fieldState } = useController(props)
  const { control } = useFormContext()
  const { label, required = false, className, icon, placeholder = "Select time" } = props

  return (
    <FormField 
      error={fieldState.error?.message} 
      label={label} 
      required={required}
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
              fieldState.error && '[&>input]:border-destructive [&>input]:focus-visible:border-destructive [&>input]:focus-visible:ring-destructive/50',
              'w-full'
            )}
            placeholder={placeholder}
            date={field.value} 
            setDate={field.onChange} 
          />
        </div>
      </div>
    </FormField>
  )
} 