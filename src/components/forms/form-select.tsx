'use client'

import * as React from 'react'
import { useController, UseControllerProps, FieldValues, useFormContext } from 'react-hook-form'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { FormField } from './form-field'
import { cn } from '@/lib/utils'

export function FormSelect<T extends FieldValues>(props: UseControllerProps<T> & {
  label?: string
  required?: boolean
  className?: string
  placeholder?: string
  options: Array<{ value: string; label: string }>
}) {
  const { field, fieldState } = useController(props)
  const { control } = useFormContext()
  const { label, required = false, className, placeholder = 'Select an option', options } = props

  return (
    <FormField
      error={fieldState.error?.message}
      label={label}
      required={required}
      className={className}
    >
      <Select
        {...field}
        {...control.register(props.name)}
        value={field.value}
        onValueChange={field.onChange}
      >
        <SelectTrigger
          className={cn(
            fieldState.error && 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/50',
          )}
          aria-invalid={fieldState.error ? 'true' : 'false'}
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
    </FormField>
  )
} 