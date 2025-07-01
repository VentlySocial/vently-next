'use client'

import * as React from 'react'
import { useFormContext, Controller } from 'react-hook-form'
import { LocationPicker } from '../location-picker'
import { FormField } from './form-field'
import { cn } from '@/lib/utils'

interface FormLocationPickerProps {
  name: string
  label?: string
  required?: boolean
  className?: string
  icon?: React.ReactNode
  placeholder?: string
  apiKey: string
  onAddressChange?: (address: string) => void
  onCoordinatesChange?: (coordinates: { lat: number, lng: number } | null) => void
}

export function FormLocationPicker({ 
  name, 
  label, 
  required = false,
  className,
  icon,
  placeholder = "Enter a location",
  apiKey,
  onAddressChange,
  onCoordinatesChange
}: FormLocationPickerProps) {
  const { control, formState: { errors }, setValue, trigger } = useFormContext()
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
              <div className={cn(
                error && '[&>div>input]:border-destructive [&>div>input]:focus-visible:border-destructive [&>div>input]:focus-visible:ring-destructive/50'
              )}>
                <LocationPicker 
                apiKey={apiKey}
                address={field.value} 
                setAddress={(address) => {
                  field.onChange(address);
                  onAddressChange?.(address);
                  
                  // Reset coordinates when user manually types (not from dropdown)
                  // This will be overridden if coordinates are set immediately after
                  setValue("latitude", 0, {
                    shouldValidate: true,
                    shouldDirty: true,
                    shouldTouch: true
                  });
                  setValue("longitude", 0, {
                    shouldValidate: true,
                    shouldDirty: true,
                    shouldTouch: true
                  });
                }} 
                setCoordinates={(coordinates) => {
                  if (coordinates) {
                    // Update latitude and longitude fields
                    setValue("latitude", coordinates.lat, { 
                      shouldValidate: true,
                      shouldDirty: true,
                      shouldTouch: true
                    });
                    setValue("longitude", coordinates.lng, {
                      shouldValidate: true,
                      shouldDirty: true,
                      shouldTouch: true
                    });
                    // Trigger validation for both address and coordinates
                    trigger(["address", "latitude", "longitude"]);
                  }
                  onCoordinatesChange?.(coordinates);
                }} 
              />
              </div>
            </div>
          </div>
        )}
      />
    </FormField>
  )
} 