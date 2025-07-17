'use client'

import * as React from 'react'
import { useController, UseControllerProps, FieldValues } from 'react-hook-form'
import { LocationPicker } from '../location-picker'
import { FormField } from './form-field'
import { cn } from '@/lib/utils'
import { PhysicalLocation } from '@/dal/dto/physical-location.dto'

export function FormLocationPicker<T extends FieldValues>({
  icon,
  className,
  error,
  ...props
}: UseControllerProps<T> & {
  required?: boolean
  className?: string
  icon?: React.ReactNode
  error?: string;
  placeholder?: string
  includeLabel?: boolean
  location?: PhysicalLocation | null
  onLocationChange?: (location: PhysicalLocation | null) => void
}) {
  const { field, fieldState } = useController(props)

  return (
    <FormField 
      error={error || fieldState.error?.message || undefined} 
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
            fieldState.error && '[&>div>input]:border-red-500 [&>div>input]:focus-visible:border-red-500 [&>div>input]:focus-visible:ring-red-500/50'
          )}>
            <LocationPicker 
            location={field.value}
            setLocation={field.onChange}
            clearLocation={() => field.onChange({
              name: "",
              address: "",
              city: "",
              state: "",
              zip_code: "",
              coordinates: {
                latitude: 0,
                longitude: 0,
              },
            })}
            />

          </div>
        </div>
      </div>
    </FormField>
  )
} 