'use client'

import * as React from 'react'
import { useController, UseControllerProps, FieldValues, useFormContext } from 'react-hook-form'
import { DatePicker } from '../date-picker'
import { FormField } from './form-field'
import { cn } from '@/lib/utils'

export function FormDatePicker<T extends FieldValues>(props: UseControllerProps<T> & {
  className?: string
  placeholder?: string
  icon?: React.ReactNode
  includeLabel?: boolean
}) {
  const { field, fieldState } = useController(props)
  const { control } = useFormContext()
  const { className, icon } = props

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
          <DatePicker 
            {...field}
            {...control.register(props.name)}
            date={field.value} 
            setDate={(date)=>{ field.onChange(date)}} 
            className="w-full"
            placeholder={props.placeholder}
            buttonClassName={cn(
              fieldState.error && '!border-destructive focus-visible:!border-destructive focus-visible:!ring-destructive/50',
              className
            )}
          />
        </div>
      </div>
    </FormField>
  )
} 