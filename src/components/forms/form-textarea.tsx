'use client'

import * as React from 'react'
import { useFormContext, Controller } from 'react-hook-form'
import { Textarea } from '../ui/textarea'
import { FormField } from './form-field'
import { cn } from '@/lib/utils'

interface FormTextareaProps extends Omit<React.ComponentProps<typeof Textarea>, 'name'> {
  name: string
  label?: string
  required?: boolean
  className?: string
}

export function FormTextarea({ 
  name, 
  label, 
  required = false,
  className,
  ...props 
}: FormTextareaProps) {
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
          <Textarea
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