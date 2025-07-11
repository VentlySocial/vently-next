'use client'

import * as React from 'react'
import { useController, UseControllerProps, FieldValues, useFormContext } from 'react-hook-form'
import { LocationPicker } from '../location-picker'
import { FormField } from './form-field'
import { cn } from '@/lib/utils'
import { PhysicalLocation } from '@/dal/dto/physical-location.dto'

export function FormLocationPicker<T extends FieldValues>({
  onLocationChange,
  icon,
  className,
  ...props
}: UseControllerProps<T> & {
  required?: boolean
  className?: string
  icon?: React.ReactNode
  placeholder?: string
  includeLabel?: boolean
  onLocationChange?: (location: PhysicalLocation | null) => void
}) {
  const { field, fieldState } = useController(props)
  const { control } = useFormContext()

  return (
    <FormField 
      error={fieldState.error?.message} 
      label={props.includeLabel ? props.name : undefined}
      className={className}
      required={props.required}
    >
      
      <div className="flex items-center gap-4">
        {icon && (
          <div className="flex-shrink-0 flex items-center justify-center w-5 h-5">
            {icon}
          </div>
        )}
        <div className="flex-1">
          <div className={cn(
            fieldState.error && '[&>div>input]:border-destructive [&>div>input]:focus-visible:border-destructive [&>div>input]:focus-visible:ring-destructive/50'
          )}>
            <LocationPicker 
            location={field.value}
            required={props.required}
            

        setLocation={(location) => {
          field.onChange(location);
          onLocationChange?.(location);
        }}


        {...control.register(props.name)}/>

          </div>
        </div>
      </div>
    </FormField>
  )
} 