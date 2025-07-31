'use client'

import * as React from 'react'
import { useController, UseControllerProps, FieldValues, useFormContext } from 'react-hook-form'
import { Input } from '../ui/input'
import { FormField } from './form-field'
import { cn } from '@/lib/utils'

export function FormInput<T extends FieldValues>(props: UseControllerProps<T> & {
  className?: string;
  includeLabel?: boolean;
  placeholder?: string;
  maxLength?: number;
}) {
  const { field, fieldState } = useController(props)
  const { control } = useFormContext()

  return (
    <FormField 
      error={fieldState.error?.message} 
      label={props.includeLabel ? props.name : undefined} 
      className={cn(
        'vently-input',
        props.className
      )}
    >
      <Input
        {...field}
        {...control.register(props.name)}
        autoComplete="off"
        value={field.value || ''}
        onChange={field.onChange}
        className={cn(
          fieldState.error && 'border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/50',
          props.className
        )}
        aria-invalid={fieldState.error ? 'true' : 'false'}
        placeholder={props.placeholder}
        maxLength={props.maxLength}
      />
    </FormField>
  )
} 