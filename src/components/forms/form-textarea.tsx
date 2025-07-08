'use client'

import * as React from 'react'
import { useController, UseControllerProps, FieldValues, useFormContext } from 'react-hook-form'
import { Textarea } from '../ui/textarea'
import { FormField } from './form-field'
import { cn } from '@/lib/utils'

export function FormTextarea<T extends FieldValues>(props: UseControllerProps<T> & {
  label?: string
  required?: boolean
  className?: string
  placeholder?: string
  rows?: number
}) {
  const { field, fieldState } = useController(props)
  const { control } = useFormContext()
  const { label, required = false, className, placeholder, rows } = props

  return (
    <FormField
      error={fieldState.error?.message}
      label={label}
      required={required}
      className={className}
    >
      <Textarea
        {...field}
        {...control.register(props.name)}
        placeholder={placeholder}
        rows={rows}
        className={cn(
          fieldState.error && 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/50',
          className
        )}
        aria-invalid={fieldState.error ? 'true' : 'false'}
      />
    </FormField>
  )
} 