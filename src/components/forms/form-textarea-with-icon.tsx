'use client'

import * as React from 'react'
import { useController, UseControllerProps, FieldValues, useFormContext } from 'react-hook-form'
import { Textarea } from '../ui/textarea'
import { FormField } from './form-field'
import { cn } from '@/lib/utils'

export function FormTextareaWithIcon<T extends FieldValues>(props: UseControllerProps<T> & {
  label?: string
  required?: boolean
  className?: string
  icon?: React.ReactNode
}) {
  const { field, fieldState } = useController(props)
  const { control } = useFormContext()
  const { label, required = false, className, icon, ...rest } = props

  return (
    <FormField 
      error={fieldState.error?.message} 
      label={label} 
      required={required}
      className={className}
    >
      <div className="flex gap-4">
        {icon && (
          <div className="flex-shrink-0 flex items-start justify-center w-5 h-full pt-2">
            {icon}
          </div>
        )}
        <div className="flex-1">
          <Textarea 
            {...field}
            {...control.register(props.name)}
            {...rest}
            className={cn(
              fieldState.error && 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/50',
              'min-h-[100px] max-w-full',
              className
            )}
            aria-invalid={fieldState.error ? 'true' : 'false'}
          />
        </div>
      </div>
    </FormField>
  )
} 