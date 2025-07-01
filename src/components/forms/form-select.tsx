'use client'

import * as React from 'react'
import { useFormContext, Controller } from 'react-hook-form'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { FormField } from './form-field'
import { cn } from '@/lib/utils'

interface FormSelectProps {
  name: string
  label?: string
  required?: boolean
  className?: string
  placeholder?: string
  options: Array<{ value: string; label: string }>
}

export function FormSelect({ 
  name, 
  label, 
  required = false,
  className,
  placeholder = 'Select an option',
  options,
}: FormSelectProps) {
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
          <Select onValueChange={field.onChange} value={field.value}>
            <SelectTrigger
              className={cn(
                error && 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/50',
              )}
              aria-invalid={error ? 'true' : 'false'}
            >
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
    </FormField>
  )
} 