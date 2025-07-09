'use client'

import * as React from 'react'
import { useController, UseControllerProps, FieldValues, useFormContext } from 'react-hook-form'
import { Input } from '../ui/input'
import { FormField } from './form-field'
import { cn } from '@/lib/utils'

export function FormInput<T extends FieldValues>(props: UseControllerProps<T> & {
  className?: string;
}) {
  const { field, fieldState } = useController(props)
  const { control } = useFormContext()

  return (
    <FormField 
      error={fieldState.error?.message} 
      label={props.name} 
    >
      <Input
        {...field}
        {...control.register(props.name)}
        value={field.value || ''}
        onChange={field.onChange}
        className={cn(
          fieldState.error && 'border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/50',
          props.className
        )}
        aria-invalid={fieldState.error ? 'true' : 'false'}
      />
    </FormField>
  )
} 