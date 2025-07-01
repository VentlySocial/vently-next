'use client'

import * as React from 'react'
import { useFormContext, Controller } from 'react-hook-form'
import { Input } from '../ui/input'
import { FormField } from './form-field'
import { cn } from '@/lib/utils'

interface FormInputProps extends Omit<React.ComponentProps<typeof Input>, 'name'> {
  name: string
  label?: string
  required?: boolean
  className?: string
}

export function FormInput({ 
  name, 
  label, 
  required = false,
  className,
  ...props 
}: FormInputProps) {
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
          <Input
            {...field}
            {...props}
            className={cn(
              error && 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/50',
              className
            )}
            aria-invalid={error ? 'true' : 'false'}
          />
        )}
      />
    </FormField>
  )
} 