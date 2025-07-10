'use client'

import * as React from 'react'
import { useController, UseControllerProps, FieldValues, useFormContext } from 'react-hook-form'
import { LocationPicker } from '../location-picker'
import { FormField } from './form-field'
import { cn } from '@/lib/utils'

export function FormLocationPicker<T extends FieldValues>({
  onAddressChange,
  onCoordinatesChange,
  icon,
  apiKey,
  required = false,
  className,
  ...props
}: UseControllerProps<T> & {
  required?: boolean
  className?: string
  icon?: React.ReactNode
  placeholder?: string
  apiKey: string
  includeLabel?: boolean
  onAddressChange?: (address: string) => void
  onCoordinatesChange?: (coordinates: { lat: number, lng: number } | null) => void
}) {
  const { field, fieldState } = useController(props)
  const { setValue, trigger, control } = useFormContext()
  console.log("is required", required)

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
          <div className={cn(
            fieldState.error && '[&>div>input]:border-destructive [&>div>input]:focus-visible:border-destructive [&>div>input]:focus-visible:ring-destructive/50'
          )}>
            <LocationPicker 
              apiKey={apiKey}
              address={field.value} 
              setAddress={(address) => {
                field.onChange(address);
                onAddressChange?.(address);
                setValue("latitude", 360, {
                  shouldValidate: true,
                  shouldDirty: true,
                  shouldTouch: true
                });
                setValue("longitude", 360, {
                  shouldValidate: true,
                  shouldDirty: true,
                  shouldTouch: true
                });
              }} 
              setCoordinates={(coordinates) => {
                if (coordinates) {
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
                  trigger(["address", "latitude", "longitude"]);
                }
                onCoordinatesChange?.(coordinates);
              }} 
              {...field}
              {...control.register(props.name)}
            />
          </div>
        </div>
      </div>
    </FormField>
  )
} 