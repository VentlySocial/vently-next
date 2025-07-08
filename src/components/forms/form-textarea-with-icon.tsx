'use client'

import * as React from 'react'
import { useFormContext, Controller } from 'react-hook-form'
import { Textarea } from '../ui/textarea'
import { FormField } from './form-field'
import { cn } from '@/lib/utils'

interface FormTextareaWithIconProps extends Omit<React.ComponentProps<typeof Textarea>, 'name'> {
  name: string
  label?: string
  required?: boolean
  className?: string
  icon?: React.ReactNode
}

export function FormTextareaWithIcon({ 
  name, 
  label, 
  required = false,
  className,
  icon,
  ...props
}: FormTextareaWithIconProps) {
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
          <div className="flex gap-4">
            {icon && (
              <div className="flex-shrink-0 flex items-start justify-center w-5 h-full pt-2">
                {icon}
              </div>
            )}
            <div className="flex-1">
              <Textarea 
                {...field}
                {...props}
                className={cn(
                  error && 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/50',
                  'min-h-[100px] max-w-full',
                  className
                )}
                aria-invalid={error ? 'true' : 'false'}
              />
            </div>
          </div>
        )}
      />
    </FormField>
  )
} 